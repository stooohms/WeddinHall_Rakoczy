IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'WeddingHallDB')
BEGIN
    CREATE DATABASE WeddingHallDB;
END
GO

USE WeddingHallDB;
GO

IF OBJECT_ID('ReservationHalls', 'U') IS NOT NULL DROP TABLE ReservationHalls;
IF OBJECT_ID('AuditLogs', 'U') IS NOT NULL DROP TABLE AuditLogs;
IF OBJECT_ID('Reservations', 'U') IS NOT NULL DROP TABLE Reservations;
IF OBJECT_ID('ReservationStatus', 'U') IS NOT NULL DROP TABLE ReservationStatus;
IF OBJECT_ID('Halls', 'U') IS NOT NULL DROP TABLE Halls;
IF OBJECT_ID('Users', 'U') IS NOT NULL DROP TABLE Users;
IF OBJECT_ID('Roles', 'U') IS NOT NULL DROP TABLE Roles;
GO

CREATE TABLE Roles (
    ID INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(50) NOT NULL
);

CREATE TABLE Users (
    ID INT PRIMARY KEY IDENTITY(1,1),
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(150) UNIQUE NOT NULL,
    PhoneNumber NVARCHAR(20),
    PasswordHash NVARCHAR(MAX) NOT NULL,
    RoleID INT NOT NULL,
    FOREIGN KEY (RoleID) REFERENCES Roles(ID)
);

CREATE TABLE Halls (
    ID INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(100) NOT NULL,
    Capacity INT NOT NULL,
    IsActive BIT DEFAULT 1
);

CREATE TABLE ReservationStatus (
    ID INT PRIMARY KEY IDENTITY(1,1),
    Name NVARCHAR(50) NOT NULL
);

CREATE TABLE Reservations (
    ID INT PRIMARY KEY IDENTITY(1,1),
    UserID INT NOT NULL,
    StatusID INT NOT NULL,
    Date DATETIME NOT NULL,
    NumberOfPeople INT NOT NULL,
    CreatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UserID) REFERENCES Users(ID),
    FOREIGN KEY (StatusID) REFERENCES ReservationStatus(ID)
);

CREATE TABLE ReservationHalls (
    ReservationID INT NOT NULL,
    HallID INT NOT NULL,
    PRIMARY KEY (ReservationID, HallID),
    FOREIGN KEY (ReservationID) REFERENCES Reservations(ID),
    FOREIGN KEY (HallID) REFERENCES Halls(ID)
);

CREATE TABLE AuditLogs (
    ID INT PRIMARY KEY IDENTITY(1,1),
    UserID INT NULL,
    Action NVARCHAR(100) NOT NULL,
    Details NVARCHAR(MAX),
    CreatedAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (UserID) REFERENCES Users(ID)
);
GO

INSERT INTO Roles (Name) VALUES ('Admin'), ('User');
INSERT INTO ReservationStatus (Name) VALUES ('Nowa'), ('Zatwierdzona'), ('Anulowana');
INSERT INTO Halls (Name, Capacity) VALUES (N'Sala Diamentowa', 250), (N'Sala Szmaragdowa', 120), (N'Taras Widokowy', 50);


INSERT INTO Users (FirstName, LastName, Email, PhoneNumber, PasswordHash, RoleID) 
VALUES ('Jan', 'Kowalski', 'admin@wedding.pl', '123456789', 'hashed_password_here', 1),
       ('Anna', 'Nowak', 'user@wedding.pl', '987654321', 'hashed_password_here', 2);
GO

CREATE FUNCTION dbo.fn_GetUserReservationCount (@Email NVARCHAR(150))
RETURNS INT
AS
BEGIN
    DECLARE @Count INT;
    SELECT @Count = COUNT(*) FROM Reservations r 
    JOIN Users u ON r.UserID = u.ID 
    WHERE u.Email = @Email;
    RETURN ISNULL(@Count, 0);
END;
GO

CREATE TRIGGER trg_AfterReservationInsert
ON Reservations
AFTER INSERT
AS
BEGIN
    INSERT INTO AuditLogs (UserID, Action, Details, CreatedAt)
    SELECT UserID, 'NEW_RESERVATION', CONCAT('Utworzono rezerwacjê na dzieñ: ', CAST(Date AS DATE)), GETDATE()
    FROM inserted;
END;
GO

CREATE PROCEDURE dbo.sp_GetFullReservationReport
AS
BEGIN
    SELECT 
        r.ID AS RezerwacjaID,
        u.FirstName + ' ' + u.LastName AS Klient,
        u.Email,
        h.Name AS Sala,
        r.Date AS DataWesela,
        s.Name AS Status
    FROM Reservations r
    JOIN Users u ON r.UserID = u.ID
    JOIN ReservationStatus s ON r.StatusID = s.ID
    JOIN ReservationHalls rh ON r.ID = rh.ReservationID
    JOIN Halls h ON rh.HallID = h.ID
    ORDER BY r.Date DESC;
END;
GO