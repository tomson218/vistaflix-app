using FastEndpoints;
using FluentValidation;

namespace backend.Features.Auth.Google
{
    public class GoogleLoginValidator : Validator<GoogleLoginRequest>
    {
        public GoogleLoginValidator()
        {
            RuleFor(x => x.IdToken).NotEmpty();
        }
    }
}
