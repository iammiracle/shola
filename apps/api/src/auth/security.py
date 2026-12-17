"""Password hashing for Shola accounts."""
import bcrypt

# Password hashing uses bcrypt directly. passlib (unmaintained) breaks on bcrypt 5.
# The hashes are the same format passlib wrote ($2b$, 12 rounds), so stored passwords still verify.
# bcrypt only uses the first 72 bytes; passlib cut longer passwords silently and bcrypt 5 raises,
# so cut them here to keep the old behaviour.
BCRYPT_MAX_BYTES = 72


def _password_bytes(password: str) -> bytes:
    return password.encode("utf-8")[:BCRYPT_MAX_BYTES]


def verify_password(hashed_password: str, plain_password: str) -> bool:
    """Verify Password

    Args:
        hashed_password (str): Stored password hash from the DB
        plain_password (str): Raw password to compare

    Returns:
        bool: True when the password matches the stored hash
    """
    if hashed_password is None:
        # passlib returned False when there was no stored hash
        return False
    return bcrypt.checkpw(
        _password_bytes(plain_password), hashed_password.encode("utf-8")
    )


def hash_password(password: str) -> str:
    """Hashes Password string

    Args:
        password (str): Plain password

    Returns:
        str: Hashed string
    """
    return bcrypt.hashpw(_password_bytes(password), bcrypt.gensalt()).decode("utf-8")
