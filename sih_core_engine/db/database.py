import asyncpg
from pgvector.asyncpg import register_vector
import os

DATABASE_URL = os.environ.get("DATABASE_URL", "postgresql://sih_user:sih_pass@localhost:5432/voiceshield")

async def init_db_pool():
    """
    Creates an async connection pool to PostgreSQL and registers
    the pgvector extension types so we can seamlessly insert and
    fetch numpy arrays as vectors.
    """
    async def init(conn):
        await register_vector(conn)
        
    pool = await asyncpg.create_pool(DATABASE_URL, init=init)
    print(f"[DB] PostgreSQL pgvector pool initialized connected to {DATABASE_URL}")
    return pool
