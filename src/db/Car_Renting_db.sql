
-- 1. USERS TABLE
CREATE TABLE Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20),
    address VARCHAR(255),
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT chk_role CHECK (role IN ('user', 'admin'))
);


-- 2. VEHICLE SPECIFICATIONS TABLE
CREATE TABLE VehicleSpecifications (
    vehicleSpec_id INT IDENTITY(1,1) PRIMARY KEY,
    manufacturer VARCHAR(100),
    model VARCHAR(100),
    year INT,
    fuel_type VARCHAR(50),
    engine_capacity VARCHAR(50),
    transmission VARCHAR(50),
    seating_capacity INT,
    color VARCHAR(50),
    features TEXT
);


-- 3. VEHICLES TABLE
CREATE TABLE Vehicles (
    vehicle_id INT IDENTITY(1,1) PRIMARY KEY,
    vehicleSpec_id INT NOT NULL,
    rental_rate DECIMAL(10,2) NOT NULL,
    availability BIT DEFAULT 1,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_vehicle_spec
        FOREIGN KEY (vehicleSpec_id)
        REFERENCES VehicleSpecifications(vehicleSpec_id)
        ON UPDATE NO ACTION
        ON DELETE NO ACTION
);


-- 4. LOCATIONS TABLE (REQUIRED BY BOOKINGS)
CREATE TABLE Locations (
    location_id INT IDENTITY(1,1) PRIMARY KEY,
    location_name VARCHAR(150) NOT NULL
);


-- 5. BOOKINGS TABLE
CREATE TABLE Bookings (
    booking_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    vehicle_id INT NOT NULL,
    location_id INT NOT NULL,
    booking_date DATETIME NOT NULL,
    return_date DATETIME NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    booking_status VARCHAR(50) DEFAULT 'Pending',
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_booking_user
        FOREIGN KEY (user_id)
        REFERENCES Users(user_id),

    CONSTRAINT fk_booking_vehicle
        FOREIGN KEY (vehicle_id)
        REFERENCES Vehicles(vehicle_id),

    CONSTRAINT fk_booking_location
        FOREIGN KEY (location_id)
        REFERENCES Locations(location_id),

    CONSTRAINT chk_booking_status
        CHECK (booking_status IN ('Pending', 'Approved', 'Cancelled', 'Completed'))
);


-- 6. PAYMENTS TABLE
CREATE TABLE Payments (
    payment_id INT IDENTITY(1,1) PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(50) DEFAULT 'Pending',
    payment_date DATETIME,
    payment_method VARCHAR(50),
    transaction_id VARCHAR(150),
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_payment_booking
        FOREIGN KEY (booking_id)
        REFERENCES Bookings(booking_id)
        ON DELETE NO ACTION,

    CONSTRAINT chk_payment_status
        CHECK (payment_status IN ('Pending', 'Paid', 'Failed'))
);


-- 7. CUSTOMER SUPPORT TICKETS TABLE
CREATE TABLE SupportTickets (
    ticket_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL,
    subject VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'Open',
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_ticket_user
        FOREIGN KEY (user_id)
        REFERENCES Users(user_id),

    CONSTRAINT chk_ticket_status
        CHECK (status IN ('Open', 'In Progress', 'Closed'))
);


--    INSERT SAMPLE DATA


-- 1. INSERT USERS
INSERT INTO Users (first_name, last_name, email, password, contact_phone, address, role)
VALUES
('John', 'mwangi', 'john@example.com', 'hashed_password', '0712345678', 'Nairobi, Kenya', 'user'),
('peter', 'junior', 'petermuigai@example.com', 'hashed_password', '0798765432', 'Mombasa, Kenya', 'admin'),
('Peter', 'Kamau', 'peter@example.com', 'hashed_password', '0722001100', 'Nakuru, Kenya', 'user');

-- 2. INSERT VEHICLE SPECIFICATIONS
INSERT INTO VehicleSpecifications (manufacturer, model, year, fuel_type, engine_capacity, transmission, seating_capacity, color, features)
VALUES
('Toyota', 'Corolla', 2020, 'Petrol', '1800cc', 'Automatic', 5, 'White', 'Airbags, ABS, Bluetooth'),
('Honda', 'Fit', 2019, 'Hybrid', '1500cc', 'Automatic', 5, 'Blue', 'Eco mode, Rear camera'),
('Nissan', 'X-Trail', 2021, 'Diesel', '2000cc', 'Manual', 7, 'Black', '4WD, Sunroof');

-- 3. INSERT VEHICLES
INSERT INTO Vehicles (vehicleSpec_id, rental_rate, availability)
VALUES
(1, 4500.00, 1),
(2, 3500.00, 1),
(3, 6000.00, 1);

-- 4. INSERT LOCATIONS
INSERT INTO Locations (location_name)
VALUES
('Nairobi CBD'),
('Mombasa Town'),
('Nakuru City');

-- 5. INSERT BOOKINGS
INSERT INTO Bookings (user_id, vehicle_id, location_id, booking_date, return_date, total_amount, booking_status)
VALUES
(1, 1, 1, '2025-01-10', '2025-01-12', 9000.00, 'Approved'),
(2, 2, 2, '2025-01-15', '2025-01-16', 3500.00, 'Pending'),
(3, 3, 3, '2025-01-20', '2025-01-23', 18000.00, 'Completed');

-- 6. INSERT PAYMENTS
INSERT INTO Payments (booking_id, amount, payment_status, payment_date, payment_method, transaction_id)
VALUES
(1, 9000.00, 'Paid', '2025-01-10', 'Mpesa', 'MPESA12345'),
(2, 3500.00, 'Pending', NULL, 'Card', NULL),
(3, 18000.00, 'Paid', '2025-01-20', 'Cash', 'CASH67890');

-- 7. INSERT SUPPORT TICKETS
INSERT INTO SupportTickets (user_id, subject, description, status)
VALUES
(1, 'Booking Issue', 'I cannot modify my booking date.', 'Open'),
(2, 'Payment Delay', 'Payment is stuck on pending.', 'In Progress'),
(3, 'Account Access', 'I forgot my password and need assistance.', 'Closed');



