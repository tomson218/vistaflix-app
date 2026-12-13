using FastEndpoints;
using FluentValidation;

namespace backend.Features.Users.GetUser
{
    public class GetUserValidator : Validator<GetUserRequest>
    {
        public GetUserValidator()
        {
            RuleFor(x => x.Id).GreaterThan(0);
        }
    }
}
