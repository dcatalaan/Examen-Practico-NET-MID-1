using System.Net;
using System.Net.Http.Json;
using Api.Models;

namespace Api.Tests;

public class ProductsTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private static readonly ProductRequest Valid = new("Teclado", "Teclado mecánico", 49.99m, 10, 1);

    [Fact]
    public async Task Admin_CanCreateReadUpdateAndDelete()
    {
        var client = await factory.CreateAuthenticatedClientAsync(ApiFactory.AdminEmail);

        var created = await client.PostAsJsonAsync("/api/products", Valid);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var product = await created.Content.ReadFromJsonAsync<ProductResponse>();
        Assert.Equal("General", product!.ProductTypeName);

        var list = await client.GetFromJsonAsync<List<ProductResponse>>("/api/products");
        Assert.Contains(list!, p => p.Id == product.Id);

        var updated = await client.PutAsJsonAsync($"/api/products/{product.Id}", Valid with { Price = 59.99m, Stock = 5 });
        Assert.Equal(HttpStatusCode.OK, updated.StatusCode);
        var fetched = await client.GetFromJsonAsync<ProductResponse>($"/api/products/{product.Id}");
        Assert.Equal(59.99m, fetched!.Price);
        Assert.Equal(5, fetched.Stock);

        var deleted = await client.DeleteAsync($"/api/products/{product.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleted.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.GetAsync($"/api/products/{product.Id}")).StatusCode);
    }

    [Fact]
    public async Task User_CanList_ButCannotModify()
    {
        var client = await factory.CreateAuthenticatedClientAsync(ApiFactory.UserEmail);

        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/api/products")).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.PostAsJsonAsync("/api/products", Valid)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.PutAsJsonAsync("/api/products/1", Valid)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, (await client.DeleteAsync("/api/products/1")).StatusCode);
    }

    public static TheoryData<ProductRequest> InvalidProducts => new()
    {
        Valid with { Name = "" },
        Valid with { Description = "" },
        Valid with { Price = 0 },
        Valid with { Price = -5 },
        Valid with { Stock = -1 },
        Valid with { ProductTypeId = 999 }
    };

    [Theory]
    [MemberData(nameof(InvalidProducts))]
    public async Task Create_InvalidProduct_ReturnsBadRequest(ProductRequest request)
    {
        var client = await factory.CreateAuthenticatedClientAsync(ApiFactory.AdminEmail);

        var response = await client.PostAsJsonAsync("/api/products", request);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task UpdateOrDelete_Missing_ReturnsNotFound()
    {
        var client = await factory.CreateAuthenticatedClientAsync(ApiFactory.AdminEmail);

        Assert.Equal(HttpStatusCode.NotFound, (await client.PutAsJsonAsync("/api/products/9999", Valid)).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await client.DeleteAsync("/api/products/9999")).StatusCode);
    }
}
