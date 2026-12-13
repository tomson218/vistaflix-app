using FastEndpoints;
using FluentValidation;

namespace backend.Features.Auth.Register
{
    public class RegisterValidator : Validator<RegisterRequest>
    {
        public RegisterValidator()
        {
            RuleFor(x => x.FirstName).MaximumLength(100).NotEmpty();
            RuleFor(x => x.LastName).MaximumLength(100).NotEmpty();
            RuleFor(x => x.Email).MaximumLength(254).NotEmpty().EmailAddress();
            RuleFor(x => x.Password).NotEmpty().MinimumLength(8).MaximumLength(128);
            RuleFor(x => x.PhoneNumber).MaximumLength(20).NotEmpty();
        }
    }
}
