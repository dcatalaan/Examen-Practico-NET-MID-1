IF DB_ID('ProductosDb') IS NULL
    CREATE DATABASE ProductosDb;
GO

USE ProductosDb;
GO

IF OBJECT_ID('dbo.Products', 'U') IS NOT NULL DROP TABLE dbo.Products;
IF OBJECT_ID('dbo.ProductTypes', 'U') IS NOT NULL DROP TABLE dbo.ProductTypes;
IF OBJECT_ID('dbo.Users', 'U') IS NOT NULL DROP TABLE dbo.Users;
GO

CREATE TABLE dbo.Users (
    Id INT IDENTITY(1,1) CONSTRAINT PK_Users PRIMARY KEY,
    Email NVARCHAR(256) NOT NULL CONSTRAINT UQ_Users_Email UNIQUE,
    PasswordHash NVARCHAR(100) NOT NULL,
    Role NVARCHAR(20) NOT NULL CONSTRAINT CK_Users_Role CHECK (Role IN ('Admin', 'User'))
);

CREATE TABLE dbo.ProductTypes (
    Id INT IDENTITY(1,1) CONSTRAINT PK_ProductTypes PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL CONSTRAINT UQ_ProductTypes_Name UNIQUE
);

CREATE TABLE dbo.Products (
    Id INT IDENTITY(1,1) CONSTRAINT PK_Products PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Description NVARCHAR(1000) NOT NULL,
    Price DECIMAL(18,2) NOT NULL CONSTRAINT CK_Products_Price CHECK (Price > 0),
    Stock INT NOT NULL CONSTRAINT CK_Products_Stock CHECK (Stock >= 0),
    ProductTypeId INT NOT NULL CONSTRAINT FK_Products_ProductTypes REFERENCES dbo.ProductTypes(Id)
);
GO

INSERT INTO dbo.Users (Email, PasswordHash, Role) VALUES
('admin@demo.com', '$2b$11$LtC/chiPdo/eFfu6uK1kjOnqaoKXcmc./7SVaOwG4Yu16Kfda.gVm', 'Admin'),
('user@demo.com', '$2b$11$eFFGRX4S7m34kuG6Kg4n.e7RoGZweWMZMewx5wFmAyAzj2pwwzfoG', 'User');

INSERT INTO dbo.ProductTypes (Name) VALUES ('Electrónica'), ('Alimentos'), ('Ropa'), ('Hogar');

INSERT INTO dbo.Products (Name, Description, Price, Stock, ProductTypeId) VALUES
('Laptop', 'Laptop 14 pulgadas, 16GB RAM', 899.99, 10, 1),
('Café', 'Café molido 500g', 7.50, 100, 2),
('Camisa', 'Camisa de algodón talla M', 19.90, 35, 3);
GO
