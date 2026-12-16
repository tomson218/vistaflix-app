using FastEndpoints;
using FastEndpoints.Swagger;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using backend.Domain;
using backend.Domain.Users;
using backend.Services;
using backend.Services.Email;
using backend.Services.Tickets;
using backend.Services.Payments;
using FastEndpoints.Security;
using System.Text.Json.Serialization;

DotNetEnv.Env.Load(".env.local");

var bld = WebApplication.CreateBuilder();

const int MinSigningKeyLength = 32;

foreach (var key in Enum.GetValues<SigningKey>())
{
    var signingKey = bld.Configuration.GetSigningKey(key);
    var isSigningKeyMissing = signingKey.IsBlank();
    var isSigningKeyTooShort = signingKey?.Length < MinSigningKeyLength;

    if (isSigningKeyMissing || isSigningKeyTooShort)
        throw new InvalidOperationException($"{key} must be configured and contain at least 32 characters.");
}

bld.Services.AddFastEndpoints();
bld.Services.SwaggerDocument(o =>
{
    o.ShortSchemaNames = true;
    o.RemoveEmptyRequestSchema = true;
    // Describe enums as strings in the OpenAPI spec, matching the API's JSON output.
    o.SerializerSettings = s => s.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
    o.DocumentSettings = s => s.SchemaSettings.SchemaProcessors.Add(new RequireNonNullablePropertiesProcessor());
});
bld.Services
   .AddAuthenticationJwtBearer(
       s => s.SigningKey = bld.Configuration.GetSigningKey(SigningKey.TokenSigningKey),
       o => o.Events = new JwtBearerEvents
       {
           OnMessageReceived = context =>
           {
               context.Token = context.Request.Cookies[AuthCookies.AccessToken];
               return Task.CompletedTask;
           }
       })
   .AddAuthorization();

bld.Services.AddScoped<TokenService>();
bld.Services.AddSingleton<CsrfTokenService>();
bld.Services.AddSingleton<IPasswordHasher<User>, PasswordHasher<User>>();

// Online payment with Stripe Checkout; off until Stripe__SecretKey is configured.
bld.Services.Configure<PaymentSettings>(bld.Configuration.GetSection(PaymentSettings.SectionName));
bld.Services.AddHttpClient(OrderPaymentService.StripeHttpClientName);
bld.Services.AddScoped<OrderPaymentService>();
bld.Services.AddHostedService<PendingOrderExpiryService>();

// The e-mail with the tickets after a purchase; off until Email__SmtpHost and Email__FromAddress are configured.
bld.Services.Configure<EmailSettings>(bld.Configuration.GetSection(EmailSettings.SectionName));
bld.Services.AddSingleton<IEmailSender, SmtpEmailSender>();
bld.Services.AddScoped<PurchaseConfirmationSender>();
bld.Services.AddScoped<TicketDocumentStore>();

bld.Services.AddDbContext<VistaFlixContext>(options =>
    options.UseNpgsql(bld.Configuration.GetConnectionString(VistaFlixContextFactory.ConnectionStringName)));

bld.Services.AddCors(options =>
{
    options.AddDefaultPolicy(
        policy =>
        {
            policy.WithOrigins("http://localhost:5173")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
        });
});

var app = bld.Build();
app.UseCors();
app.UseMiddleware<CsrfMiddleware>();
app.UseAuthentication()
   .UseAuthorization();
// Serialize enums as their names (e.g. "COMEDY") and reject numeric enum values in requests.
app.UseFastEndpoints(c => c.Serializer.Options.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false)));

var isDevelopment = app.Environment.IsDevelopment();

if (isDevelopment)
{
    app.UseSwaggerGen();

    // An admin login, demo movies and screenings for the next two weeks; never runs in production.
    using var scope = app.Services.CreateScope();
    try
    {
        await DevelopmentDataSeeder.SeedAsync(
            scope.ServiceProvider.GetRequiredService<VistaFlixContext>(),
            scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>(),
            DateTime.UtcNow);
    }
    catch (Exception exception)
    {
        // Keep the API running (e.g. when migrations haven't been applied yet) but make the problem visible.
        app.Logger.LogError(exception, "Seeding development data failed.");
    }
}

app.Run();
