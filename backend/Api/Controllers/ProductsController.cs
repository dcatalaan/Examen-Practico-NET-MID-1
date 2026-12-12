using Api.Data;
using Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Api.Controllers;

[ApiController]
[Authorize]
[Route("api/products")]
public class ProductsController(AppDbContext db) : ControllerBase
{
    private static IQueryable<ProductResponse> Project(IQueryable<Product> source) => source.Select(p =>
        new ProductResponse(p.Id, p.Name, p.Description, p.Price, p.Stock, p.ProductTypeId, p.ProductType!.Name));

    [HttpGet]
    public async Task<IEnumerable<ProductResponse>> GetAll() => await Project(db.Products.OrderBy(p => p.Name)).ToListAsync();

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductResponse>> Get(int id) =>
        await Project(db.Products.Where(p => p.Id == id)).SingleOrDefaultAsync() is { } product ? product : NotFound();

    [HttpPost]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<ProductResponse>> Create(ProductRequest request)
    {
        if (!await TypeExists(request.ProductTypeId)) return InvalidType();
        var product = new Product { Name = "", Description = "" };
        Map(request, product);
        db.Products.Add(product);
        await db.SaveChangesAsync();
        return CreatedAtAction(nameof(Get), new { id = product.Id }, await Project(db.Products.Where(p => p.Id == product.Id)).SingleAsync());
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<ActionResult<ProductResponse>> Update(int id, ProductRequest request)
    {
        var product = await db.Products.FindAsync(id);
        if (product is null) return NotFound();
        if (!await TypeExists(request.ProductTypeId)) return InvalidType();
        Map(request, product);
        await db.SaveChangesAsync();
        return await Project(db.Products.Where(p => p.Id == id)).SingleAsync();
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = Roles.Admin)]
    public async Task<IActionResult> Delete(int id)
    {
        var product = await db.Products.FindAsync(id);
        if (product is null) return NotFound();
        db.Products.Remove(product);
        await db.SaveChangesAsync();
        return NoContent();
    }

    private Task<bool> TypeExists(int id) => db.ProductTypes.AnyAsync(t => t.Id == id);

    private ActionResult InvalidType()
    {
        ModelState.AddModelError(nameof(ProductRequest.ProductTypeId), "El tipo de producto no existe.");
        return ValidationProblem(ModelState);
    }

    private static void Map(ProductRequest r, Product p)
    {
        p.Name = r.Name.Trim();
        p.Description = r.Description.Trim();
        p.Price = r.Price;
        p.Stock = r.Stock;
        p.ProductTypeId = r.ProductTypeId;
    }
}
