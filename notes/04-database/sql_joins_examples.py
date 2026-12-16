"""A08: run three joins against a fresh, in-memory SQLite database."""

import sqlite3


QUERIES = [
    ("INNER JOIN", """
        SELECT c.name, o.id AS order_id
        FROM customers AS c
        INNER JOIN orders AS o ON c.id = o.customer_id
        ORDER BY c.id, o.id;
    """),
    ("LEFT JOIN", """
        SELECT c.name, o.id AS order_id
        FROM customers AS c
        LEFT JOIN orders AS o ON c.id = o.customer_id
        ORDER BY c.id, o.id;
    """),
    ("Customers without orders", """
        SELECT c.id, c.name
        FROM customers AS c
        LEFT JOIN orders AS o ON c.id = o.customer_id
        WHERE o.id IS NULL
        ORDER BY c.id;
    """),
]


def main() -> None:
    connection = sqlite3.connect(":memory:")
    try:
        connection.executescript("""
            PRAGMA foreign_keys = ON;
            CREATE TABLE customers (
                id INTEGER PRIMARY KEY NOT NULL,
                name TEXT NOT NULL
            );
            CREATE TABLE orders (
                id INTEGER PRIMARY KEY NOT NULL,
                customer_id INTEGER NOT NULL REFERENCES customers(id)
            );
            INSERT INTO customers VALUES (1, 'Amy'), (2, 'Ben'), (3, 'Cat');
            INSERT INTO orders VALUES (101, 1), (102, 1), (103, 2);
        """)
        for label, sql in QUERIES:
            rows = connection.execute(sql).fetchall()
            print(f"{label}: {len(rows)} {'row' if len(rows) == 1 else 'rows'}")
            for row in rows:
                print(row)
            print()
    finally:
        connection.close()


if __name__ == "__main__":
    main()
