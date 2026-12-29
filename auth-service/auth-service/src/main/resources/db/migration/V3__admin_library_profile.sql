ALTER TABLE users ADD COLUMN phone VARCHAR(40) NULL;

CREATE TABLE library_settings (
    id BIGINT NOT NULL PRIMARY KEY,
    library_name VARCHAR(200) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    phone VARCHAR(40),
    address VARCHAR(500),
    website VARCHAR(255),
    description VARCHAR(1000),
    logo_data MEDIUMTEXT
);

INSERT INTO library_settings (id, library_name, contact_email, phone, address, website, description)
VALUES (1, 'SmartLibrary', 'biblioteca@smartlibrary.local', '', '', '', 'Biblioteca universitaria');
