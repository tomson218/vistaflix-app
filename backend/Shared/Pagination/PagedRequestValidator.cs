using FastEndpoints;
using FluentValidation;

namespace backend.Shared.Pagination
{
    /// <summary>Base validator for paged requests; endpoint validators derive from it and add their own rules.</summary>
    public abstract class PagedRequestValidator<TRequest> : Validator<TRequest> where TRequest : PagedRequest
    {
        protected PagedRequestValidator()
        {
            RuleFor(x => x.Page).GreaterThan(0);
            RuleFor(x => x.PageSize).InclusiveBetween(1, PagedRequest.MaxPageSize);
        }
    }
}
