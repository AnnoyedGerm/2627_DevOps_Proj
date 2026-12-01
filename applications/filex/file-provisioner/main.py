import os
import time
import httpx

FILEX_URL = os.environ["FILEX_URL"]
FILEX_TOKEN = os.environ["FILEX_TOKEN"]

headers = {
    "X-Filex-Token": FILEX_TOKEN
}

def get_users():
    response = httpx.get(
        f"{FILEX_URL}/api/admin/users",
        headers=headers,
        timeout=10
    )

    response.raise_for_status()
    return response.json()


def get_user_groups(user_id):
    response = httpx.get(
        f"{FILEX_URL}/api/admin/users/{user_id}/groups",
        headers=headers,
        timeout=10
    )

    response.raise_for_status()
    return response.json()

def get_eligible_users():
    eligible_users = []

    for user in get_users():
        if not user["enabled"]:
            continue

        groups = get_user_groups(user["id"])["groups"]

        if any(group["name"] == "filex-users" for group in groups):
            eligible_users.append(user)

    return eligible_users

def create_user_folder(username):
    response = httpx.get(
        f"{FILEX_URL}/api/files/manager",
        params={
            "q": "index",
            "action": "index",
            "path": "Files://user"
        },
        headers=headers,
        timeout=10
    )
    response.raise_for_status()

    for item in response.json()["files"]:
        if item["basename"] == username:
            print(f"{username} already exists")
            return

    response = httpx.post(
        f"{FILEX_URL}/api/files/manager",
        params={
            "q": "newfolder",
            "action": "newfolder"},
        json={"path": "Files://user", "name": username},
        headers=headers,
        timeout=10
    )
    response.raise_for_status()

    print(f"Created folder for {username}")

def assign_folder_permissions(user):
    def assign_folder_permissions(user):
    path = f"Files://user/{user['username']}"

    # Retrieve existing permissions
    response = httpx.get(
        f"{FILEX_URL}/api/files/permissions",
        params={"path": path},
        headers=headers,
        timeout=10
    )
    response.raise_for_status()

    # Skip if the user is already an owner
    for permission in response.json()["direct"]:
        if (
            permission["user_id"] == user["id"]
            and permission["level"] == "owner"
        ):
            return

    # Assign owner permissions
    response = httpx.post(
        f"{FILEX_URL}/api/files/permissions",
        json={
            "path": path,
            "user_id": user["id"],
            "level": "owner"
        },
        headers=headers,
        timeout=10
    )
    response.raise_for_status()

    print(f"Assigned ownership to {user['username']}")


if __name__ == "__main__":
    while True:
        try:
            for user in get_eligible_users():
                create_user_folder(user["username"])
                assign_folder_permissions(user)
        except httpx.HTTPError as error:
            print(f"Error: {error}")

        time.sleep(120)
