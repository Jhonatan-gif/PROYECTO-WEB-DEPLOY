-- ============================================================
-- CARRITO DE COMPRAS
-- Ejecutar en SSMS sobre la BD StockDinamico
-- ============================================================

USE StockDinamico;
GO

-- ============================================================
-- TABLA: Carrito (cabecera por usuario)
-- ============================================================
IF OBJECT_ID('dbo.CarritoItems', 'U') IS NOT NULL DROP TABLE dbo.CarritoItems;
IF OBJECT_ID('dbo.Carrito',      'U') IS NOT NULL DROP TABLE dbo.Carrito;
GO

CREATE TABLE dbo.Carrito (
    Id            INT IDENTITY(1,1) PRIMARY KEY,
    UsuarioId     INT NOT NULL,
    Estado        NVARCHAR(20) NOT NULL DEFAULT 'activo',
    FechaCreacion DATETIME2 NOT NULL DEFAULT GETDATE(),
    FechaUpdate   DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_Carrito_Usuarios FOREIGN KEY (UsuarioId) REFERENCES dbo.Usuarios(Id),
    CONSTRAINT UQ_Carrito_Usuario  UNIQUE (UsuarioId),   -- 1 carrito activo por usuario
    CONSTRAINT CK_Carrito_Estado   CHECK (Estado IN ('activo', 'confirmado', 'cancelado'))
);
GO

-- ============================================================
-- TABLA: CarritoItems (líneas del carrito)
-- ============================================================
CREATE TABLE dbo.CarritoItems (
    Id              INT IDENTITY(1,1) PRIMARY KEY,
    CarritoId       INT NOT NULL,
    ProductoId      INT NOT NULL,
    Cantidad        INT NOT NULL,
    PrecioUnitario  DECIMAL(18,2) NOT NULL,  -- precio dinámico al momento de agregar
    FechaAgregado   DATETIME2 NOT NULL DEFAULT GETDATE(),
    CONSTRAINT FK_CarritoItems_Carrito   FOREIGN KEY (CarritoId)  REFERENCES dbo.Carrito(Id),
    CONSTRAINT FK_CarritoItems_Producto  FOREIGN KEY (ProductoId) REFERENCES dbo.Productos(Id),
    CONSTRAINT UQ_CarritoItems_Producto  UNIQUE (CarritoId, ProductoId),
    CONSTRAINT CK_CarritoItems_Cantidad  CHECK (Cantidad > 0),
    CONSTRAINT CK_CarritoItems_Precio    CHECK (PrecioUnitario > 0)
);
GO

-- ============================================================
-- SP: sp_ConfirmarCarrito
-- Confirma la compra: descuenta stock (FEFO) y registra ventas
-- ============================================================
IF OBJECT_ID('dbo.sp_ConfirmarCarrito', 'P') IS NOT NULL
    DROP PROCEDURE dbo.sp_ConfirmarCarrito;
GO

CREATE PROCEDURE dbo.sp_ConfirmarCarrito
    @UsuarioId INT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;

    DECLARE @CarritoId    INT;
    DECLARE @ErrorMsg     NVARCHAR(500);
    DECLARE @TotalCompra  DECIMAL(18,2) = 0;

    BEGIN TRANSACTION;

    BEGIN TRY
        -- 1. Obtener carrito activo del usuario
        SELECT @CarritoId = Id
        FROM   dbo.Carrito
        WHERE  UsuarioId = @UsuarioId AND Estado = 'activo';

        IF @CarritoId IS NULL
        BEGIN
            RAISERROR('No existe carrito activo para este usuario', 16, 1);
            RETURN;
        END

        -- 2. Verificar que el carrito tiene items
        IF NOT EXISTS (SELECT 1 FROM dbo.CarritoItems WHERE CarritoId = @CarritoId)
        BEGIN
            RAISERROR('El carrito esta vacio', 16, 1);
            RETURN;
        END

        -- 3. Verificar stock suficiente para cada producto
        SELECT @ErrorMsg = p.Nombre
        FROM dbo.CarritoItems ci
        INNER JOIN dbo.Productos p ON ci.ProductoId = p.Id
        WHERE ci.CarritoId = @CarritoId
          AND ci.Cantidad > (
              SELECT ISNULL(SUM(l.Cantidad - l.CantidadReservada), 0)
              FROM dbo.LotesInventario l
              WHERE l.ProductoId = ci.ProductoId
                AND l.Activo = 1
                AND l.FechaCaducidad > CAST(GETDATE() AS DATE)
          );

        IF @ErrorMsg IS NOT NULL
        BEGIN
            RAISERROR('Stock insuficiente para el producto: %s', 16, 1, @ErrorMsg);
            RETURN;
        END

        -- 4. Para cada item del carrito, descontar stock FEFO
        --    (First Expired First Out — el lote que vence antes se vende primero)
        DECLARE @ProductoId     INT;
        DECLARE @CantidadNecesaria INT;
        DECLARE @PrecioVenta    DECIMAL(18,2);
        DECLARE @LoteId         INT;
        DECLARE @CantidadLote   INT;
        DECLARE @CantidadADescontar INT;

        DECLARE cur CURSOR LOCAL FAST_FORWARD FOR
            SELECT ProductoId, Cantidad, PrecioUnitario
            FROM   dbo.CarritoItems
            WHERE  CarritoId = @CarritoId;

        OPEN cur;
        FETCH NEXT FROM cur INTO @ProductoId, @CantidadNecesaria, @PrecioVenta;

        WHILE @@FETCH_STATUS = 0
        BEGIN
            SET @TotalCompra = @TotalCompra + (@CantidadNecesaria * @PrecioVenta);

            -- Registrar venta en historial (una línea por producto)
            INSERT INTO dbo.HistorialVentas (ProductoId, UsuarioId, Cantidad, PrecioVenta, FechaVenta)
            VALUES (@ProductoId, @UsuarioId, @CantidadNecesaria, @PrecioVenta, GETDATE());

            -- Descontar stock lote por lote (FEFO)
            DECLARE cur_lotes CURSOR LOCAL FAST_FORWARD FOR
                SELECT Id, Cantidad - CantidadReservada
                FROM   dbo.LotesInventario
                WHERE  ProductoId = @ProductoId
                  AND  Activo = 1
                  AND  FechaCaducidad > CAST(GETDATE() AS DATE)
                  AND  (Cantidad - CantidadReservada) > 0
                ORDER BY FechaCaducidad ASC;  -- FEFO

            OPEN cur_lotes;
            FETCH NEXT FROM cur_lotes INTO @LoteId, @CantidadLote;

            WHILE @@FETCH_STATUS = 0 AND @CantidadNecesaria > 0
            BEGIN
                SET @CantidadADescontar = CASE
                    WHEN @CantidadLote >= @CantidadNecesaria THEN @CantidadNecesaria
                    ELSE @CantidadLote
                END;

                UPDATE dbo.LotesInventario
                SET    Cantidad = Cantidad - @CantidadADescontar
                WHERE  Id = @LoteId;

                SET @CantidadNecesaria = @CantidadNecesaria - @CantidadADescontar;

                FETCH NEXT FROM cur_lotes INTO @LoteId, @CantidadLote;
            END

            CLOSE cur_lotes;
            DEALLOCATE cur_lotes;

            FETCH NEXT FROM cur INTO @ProductoId, @CantidadNecesaria, @PrecioVenta;
        END

        CLOSE cur;
        DEALLOCATE cur;

        -- 5. Marcar carrito como confirmado
        UPDATE dbo.Carrito
        SET    Estado      = 'confirmado',
               FechaUpdate = GETDATE()
        WHERE  Id = @CarritoId;

        -- 6. Eliminar items del carrito confirmado
        DELETE FROM dbo.CarritoItems WHERE CarritoId = @CarritoId;

        COMMIT TRANSACTION;

        -- Retornar resumen de la compra
        SELECT
            @CarritoId   AS CarritoId,
            @UsuarioId   AS UsuarioId,
            @TotalCompra AS TotalCompra,
            GETDATE()    AS FechaConfirmacion,
            'confirmado' AS Estado;

    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        DECLARE @ErrMsg NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@ErrMsg, 16, 1);
    END CATCH
END
GO

PRINT '✅ Tablas Carrito y CarritoItems creadas';
PRINT '✅ SP sp_ConfirmarCarrito creado';
GO
