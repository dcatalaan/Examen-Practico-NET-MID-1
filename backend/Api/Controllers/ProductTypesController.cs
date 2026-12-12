using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Authorize]
[Route("api/product-types")]
public class ProductTypesController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<IEnumerable<ProductTypeResponse>> GetAll() =>
        await db.ProductTypes.OrderBy(t => t.Name).Select(t => new ProductTypeResponse(t.Id, t.Name)).ToListAsync();
}
