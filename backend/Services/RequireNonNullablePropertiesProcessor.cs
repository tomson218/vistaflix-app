using NJsonSchema.Generation;

namespace backend.Services
{
    /// <summary>
    /// Marks every non-nullable DTO property as required in the OpenAPI schema,
    /// so generated frontend types don't make always-present fields optional.
    /// </summary>
    public class RequireNonNullablePropertiesProcessor : ISchemaProcessor
    {
        public void Process(SchemaProcessorContext context)
        {
            foreach (var property in context.Schema.ActualProperties.Values)
            {
                var isNullable = property.IsNullableRaw == true;

                if (!isNullable)
                {
                    property.IsRequired = true;
                }
            }
        }
    }
}
