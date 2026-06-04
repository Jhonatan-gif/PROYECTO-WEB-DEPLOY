-- ============================================================
-- CRUD COMPLETO - Procedimientos Almacenados
-- Ejecutar en SSMS sobre StockDinamico
-- ============================================================
USE StockDinamico;
GO

-- ============================================================
-- PRODUCTOS CRUD
-- ============================================================

-- Crear producto
IF OBJECT_ID('dbo.sp_CrearProducto','P') IS NOT NULL DROP PROCEDURE dbo.sp_CrearProducto;
GO
CREATE PROCEDURE dbo.sp_CrearProducto
    @SKU         NVARCHAR(50),
    @Nombre      NVARCHAR(200),
    @Descripcion NVARCHAR(500) = NULL,
    @PrecioBase  DECIMAL(18,2),
    @Categoria   NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM dbo.Productos WHERE SKU = @SKU)
        RAISERROR('Ya existe un producto con ese SKU', 16, 1);
    ELSE
    BEGIN
        INSERT INTO dbo.Productos (SKU, Nombre, Descripcion, PrecioBase, Categoria)
        VALUES (@SKU, @Nombre, @Descripcion, @PrecioBase, @Categoria);
        SELECT SCOPE_IDENTITY() AS Id;
    END
END
GO

-- Editar producto
IF OBJECT_ID('dbo.sp_EditarProducto','P') IS NOT NULL DROP PROCEDURE dbo.sp_EditarProducto;
GO
CREATE PROCEDURE dbo.sp_EditarProducto
    @Id          INT,
    @SKU         NVARCHAR(50),
    @Nombre      NVARCHAR(200),
    @Descripcion NVARCHAR(500) = NULL,
    @PrecioBase  DECIMAL(18,2),
    @Categoria   NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM dbo.Productos WHERE SKU = @SKU AND Id != @Id)
        RAISERROR('Ya existe otro producto con ese SKU', 16, 1);
    ELSE
    BEGIN
        UPDATE dbo.Productos
        SET SKU=@SKU, Nombre=@Nombre, Descripcion=@Descripcion,
            PrecioBase=@PrecioBase, Categoria=@Categoria
        WHERE Id=@Id;
        SELECT @@ROWCOUNT AS Afectados;
    END
END
GO

-- Eliminar producto (soft delete)
IF OBJECT_ID('dbo.sp_EliminarProducto','P') IS NOT NULL DROP PROCEDURE dbo.sp_EliminarProducto;
GO
CREATE PROCEDURE dbo.sp_EliminarProducto @Id INT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Productos SET Activo=0 WHERE Id=@Id;
    SELECT @@ROWCOUNT AS Afectados;
END
GO

-- ============================================================
-- LOTES CRUD
-- ============================================================

-- Crear lote
IF OBJECT_ID('dbo.sp_CrearLote','P') IS NOT NULL DROP PROCEDURE dbo.sp_CrearLote;
GO
CREATE PROCEDURE dbo.sp_CrearLote
    @ProductoId     INT,
    @NumeroLote     NVARCHAR(50),
    @Cantidad       INT,
    @FechaCaducidad DATE,
    @CostoUnitario  DECIMAL(18,2)
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM dbo.LotesInventario WHERE NumeroLote = @NumeroLote)
        RAISERROR('Ya existe un lote con ese número', 16, 1);
    ELSE
    BEGIN
        INSERT INTO dbo.LotesInventario
            (ProductoId, NumeroLote, Cantidad, FechaCaducidad, CostoUnitario)
        VALUES
            (@ProductoId, @NumeroLote, @Cantidad, @FechaCaducidad, @CostoUnitario);
        SELECT SCOPE_IDENTITY() AS Id;
    END
END
GO

-- Editar lote
IF OBJECT_ID('dbo.sp_EditarLote','P') IS NOT NULL DROP PROCEDURE dbo.sp_EditarLote;
GO
CREATE PROCEDURE dbo.sp_EditarLote
    @Id             INT,
    @Cantidad       INT,
    @FechaCaducidad DATE,
    @CostoUnitario  DECIMAL(18,2)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.LotesInventario
    SET Cantidad=@Cantidad, FechaCaducidad=@FechaCaducidad, CostoUnitario=@CostoUnitario
    WHERE Id=@Id;
    SELECT @@ROWCOUNT AS Afectados;
END
GO

-- Eliminar lote (soft delete)
IF OBJECT_ID('dbo.sp_EliminarLote','P') IS NOT NULL DROP PROCEDURE dbo.sp_EliminarLote;
GO
CREATE PROCEDURE dbo.sp_EliminarLote @Id INT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.LotesInventario SET Activo=0 WHERE Id=@Id;
    SELECT @@ROWCOUNT AS Afectados;
END
GO

-- ============================================================
-- USUARIOS CRUD
-- ============================================================

-- Crear usuario
IF OBJECT_ID('dbo.sp_CrearUsuario','P') IS NOT NULL DROP PROCEDURE dbo.sp_CrearUsuario;
GO
CREATE PROCEDURE dbo.sp_CrearUsuario
    @Nombre       NVARCHAR(100),
    @Email        NVARCHAR(150),
    @PasswordHash NVARCHAR(255),
    @RolId        INT,
    @TipoNegocio  NVARCHAR(10)
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM dbo.Usuarios WHERE Email = @Email)
        RAISERROR('Ya existe un usuario con ese email', 16, 1);
    ELSE
    BEGIN
        INSERT INTO dbo.Usuarios (Nombre, Email, PasswordHash, RolId, TipoNegocio)
        VALUES (@Nombre, @Email, @PasswordHash, @RolId, @TipoNegocio);
        SELECT SCOPE_IDENTITY() AS Id;
    END
END
GO

-- Editar usuario
IF OBJECT_ID('dbo.sp_EditarUsuario','P') IS NOT NULL DROP PROCEDURE dbo.sp_EditarUsuario;
GO
CREATE PROCEDURE dbo.sp_EditarUsuario
    @Id          INT,
    @Nombre      NVARCHAR(100),
    @Email       NVARCHAR(150),
    @RolId       INT,
    @TipoNegocio NVARCHAR(10),
    @Activo      BIT
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (SELECT 1 FROM dbo.Usuarios WHERE Email=@Email AND Id != @Id)
        RAISERROR('Ya existe otro usuario con ese email', 16, 1);
    ELSE
    BEGIN
        UPDATE dbo.Usuarios
        SET Nombre=@Nombre, Email=@Email, RolId=@RolId,
            TipoNegocio=@TipoNegocio, Activo=@Activo
        WHERE Id=@Id;
        SELECT @@ROWCOUNT AS Afectados;
    END
END
GO

-- Cambiar contraseña
IF OBJECT_ID('dbo.sp_CambiarPassword','P') IS NOT NULL DROP PROCEDURE dbo.sp_CambiarPassword;
GO
CREATE PROCEDURE dbo.sp_CambiarPassword
    @Id           INT,
    @PasswordHash NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.Usuarios SET PasswordHash=@PasswordHash WHERE Id=@Id;
    SELECT @@ROWCOUNT AS Afectados;
END
GO

-- ============================================================
-- REGLAS DE PRECIOS CRUD
-- ============================================================

-- Editar factor de regla
IF OBJECT_ID('dbo.sp_EditarRegla','P') IS NOT NULL DROP PROCEDURE dbo.sp_EditarRegla;
GO
CREATE PROCEDURE dbo.sp_EditarRegla
    @Id                  INT,
    @Descripcion         NVARCHAR(200),
    @FactorMultiplicador DECIMAL(10,4),
    @Activo              BIT
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE dbo.ReglasPrecios
    SET Descripcion=@Descripcion,
        FactorMultiplicador=@FactorMultiplicador,
        Activo=@Activo
    WHERE Id=@Id;
    SELECT @@ROWCOUNT AS Afectados;
END
GO

-- ============================================================
-- CARRITO (ya en 05_carrito.sql, aquí añadimos los demás SP)
-- ============================================================

-- Obtener o crear carrito activo
IF OBJECT_ID('dbo.sp_ObtenerCarrito','P') IS NOT NULL DROP PROCEDURE dbo.sp_ObtenerCarrito;
GO
CREATE PROCEDURE dbo.sp_ObtenerCarrito @UsuarioId INT
AS
BEGIN
    SET NOCOUNT ON;

    -- Crear carrito si no existe
    IF NOT EXISTS (SELECT 1 FROM dbo.Carrito WHERE UsuarioId=@UsuarioId AND Estado='activo')
        INSERT INTO dbo.Carrito (UsuarioId) VALUES (@UsuarioId);

    SELECT
        c.Id AS carritoId,
        ci.Id AS itemId,
        ci.ProductoId,
        p.SKU,
        p.Nombre,
        p.Categoria,
        ci.Cantidad,
        ci.PrecioUnitario,
        ci.Cantidad * ci.PrecioUnitario AS Subtotal,
        ci.FechaAgregado,
        -- Recalcular precio actual para mostrar si cambio
        dbo.fn_CalcularPrecioDinamico(ci.ProductoId, @UsuarioId) AS PrecioActual
    FROM dbo.Carrito c
    LEFT JOIN dbo.CarritoItems ci ON c.Id = ci.CarritoId
    LEFT JOIN dbo.Productos p ON ci.ProductoId = p.Id
    WHERE c.UsuarioId = @UsuarioId AND c.Estado = 'activo'
    ORDER BY ci.FechaAgregado DESC;
END
GO

-- Agregar o actualizar item en carrito
IF OBJECT_ID('dbo.sp_AgregarAlCarrito','P') IS NOT NULL DROP PROCEDURE dbo.sp_AgregarAlCarrito;
GO
CREATE PROCEDURE dbo.sp_AgregarAlCarrito
    @UsuarioId  INT,
    @ProductoId INT,
    @Cantidad   INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @CarritoId INT;
    DECLARE @PrecioDinamico DECIMAL(18,2);
    DECLARE @StockDisponible INT;

    -- Verificar stock
    SELECT @StockDisponible = ISNULL(SUM(Cantidad - CantidadReservada), 0)
    FROM dbo.LotesInventario
    WHERE ProductoId=@ProductoId AND Activo=1
      AND FechaCaducidad > CAST(GETDATE() AS DATE);

    IF @StockDisponible < @Cantidad
        RAISERROR('Stock insuficiente. Disponible: %d', 16, 1, @StockDisponible);

    -- Obtener o crear carrito
    SELECT @CarritoId = Id FROM dbo.Carrito
    WHERE UsuarioId=@UsuarioId AND Estado='activo';

    IF @CarritoId IS NULL
    BEGIN
        INSERT INTO dbo.Carrito (UsuarioId) VALUES (@UsuarioId);
        SET @CarritoId = SCOPE_IDENTITY();
    END

    -- Calcular precio dinámico actual
    SET @PrecioDinamico = dbo.fn_CalcularPrecioDinamico(@ProductoId, @UsuarioId);

    -- Insertar o actualizar item
    IF EXISTS (SELECT 1 FROM dbo.CarritoItems WHERE CarritoId=@CarritoId AND ProductoId=@ProductoId)
        UPDATE dbo.CarritoItems
        SET Cantidad=@Cantidad, PrecioUnitario=@PrecioDinamico
        WHERE CarritoId=@CarritoId AND ProductoId=@ProductoId;
    ELSE
        INSERT INTO dbo.CarritoItems (CarritoId, ProductoId, Cantidad, PrecioUnitario)
        VALUES (@CarritoId, @ProductoId, @Cantidad, @PrecioDinamico);

    -- Actualizar timestamp carrito
    UPDATE dbo.Carrito SET FechaUpdate=GETDATE() WHERE Id=@CarritoId;

    SELECT 'ok' AS resultado, @PrecioDinamico AS precioAplicado;
END
GO

-- Eliminar item del carrito
IF OBJECT_ID('dbo.sp_EliminarDelCarrito','P') IS NOT NULL DROP PROCEDURE dbo.sp_EliminarDelCarrito;
GO
CREATE PROCEDURE dbo.sp_EliminarDelCarrito
    @UsuarioId  INT,
    @ProductoId INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE ci
    FROM dbo.CarritoItems ci
    INNER JOIN dbo.Carrito c ON ci.CarritoId = c.Id
    WHERE c.UsuarioId=@UsuarioId AND c.Estado='activo'
      AND ci.ProductoId=@ProductoId;
    SELECT @@ROWCOUNT AS Afectados;
END
GO

-- Vaciar carrito
IF OBJECT_ID('dbo.sp_VaciarCarrito','P') IS NOT NULL DROP PROCEDURE dbo.sp_VaciarCarrito;
GO
CREATE PROCEDURE dbo.sp_VaciarCarrito @UsuarioId INT
AS
BEGIN
    SET NOCOUNT ON;
    DELETE ci
    FROM dbo.CarritoItems ci
    INNER JOIN dbo.Carrito c ON ci.CarritoId = c.Id
    WHERE c.UsuarioId=@UsuarioId AND c.Estado='activo';
    SELECT @@ROWCOUNT AS Afectados;
END
GO

-- Historial de compras del usuario
IF OBJECT_ID('dbo.sp_HistorialCompras','P') IS NOT NULL DROP PROCEDURE dbo.sp_HistorialCompras;
GO
CREATE PROCEDURE dbo.sp_HistorialCompras @UsuarioId INT
AS
BEGIN
    SET NOCOUNT ON;
    SELECT
        hv.Id,
        hv.FechaVenta,
        p.SKU,
        p.Nombre AS Producto,
        p.Categoria,
        hv.Cantidad,
        hv.PrecioVenta AS PrecioUnitario,
        hv.Cantidad * hv.PrecioVenta AS Subtotal
    FROM dbo.HistorialVentas hv
    INNER JOIN dbo.Productos p ON hv.ProductoId = p.Id
    WHERE hv.UsuarioId = @UsuarioId
    ORDER BY hv.FechaVenta DESC;
END
GO

PRINT '✅ Todos los stored procedures CRUD creados exitosamente';
GO
