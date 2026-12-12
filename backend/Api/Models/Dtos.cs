using System.ComponentModel.DataAnnotations;

namespace Api.Models;

public record LoginRequest(
    [Required, EmailAddress, StringLength(256)] string Email,
    [Required, StringLength(100)] string Password);

public record LoginResponse(string Token, string Email, string Role);

public record ProductRequest(
    [Required, StringLength(150)] string Name,
    [Required, StringLength(1000)] string Description,
    [Range(typeof(decimal), "0.01", "9999999999")] decimal Price,
    [Range(0, int.MaxValue)] int Stock,
    [Range(1, int.MaxValue)] int ProductTypeId);

public record ProductResponse(int Id, string Name, string Description, decimal Price, int Stock, int ProductTypeId, string ProductTypeName);

public record ProductTypeResponse(int Id, string Name);
