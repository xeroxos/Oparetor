-- Run in the dedicated Oparetor database using its migration role.
CREATE TABLE IF NOT EXISTS authorized_profiles (
  uid varchar(25) PRIMARY KEY CHECK (uid ~ '^[0-9]{5,25}$'),
  display_name varchar(150) NOT NULL CHECK (length(trim(display_name)) > 0),
  username varchar(100),
  authorized_at timestamptz NOT NULL DEFAULT now()
);
-- Grant the application role SELECT only if it only performs lookups.
-- Register only profiles whose owners have authorized this use.
