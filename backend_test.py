#!/usr/bin/env python3
"""
Comprehensive backend test suite for Maritime Ops API
Tests all auth and records endpoints with proper validation
"""

import requests
import uuid
import json
from typing import Dict, Any

# Base URL from frontend/.env REACT_APP_BACKEND_URL
BASE_URL = "https://whatsapp-connect-236.preview.emergentagent.com/api"

class TestRunner:
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.errors = []
        
    def test(self, name: str, condition: bool, error_msg: str = ""):
        if condition:
            self.passed += 1
            print(f"✅ {name}")
        else:
            self.failed += 1
            print(f"❌ {name}")
            if error_msg:
                print(f"   Error: {error_msg}")
                self.errors.append(f"{name}: {error_msg}")
    
    def summary(self):
        print("\n" + "="*60)
        print(f"SUMMARY: {self.passed} passed, {self.failed} failed")
        print("="*60)
        if self.errors:
            print("\nFailed Tests:")
            for error in self.errors:
                print(f"  - {error}")
        return self.failed == 0

def main():
    runner = TestRunner()
    
    print("="*60)
    print("Maritime Ops Backend API Test Suite")
    print("="*60)
    print(f"Base URL: {BASE_URL}\n")
    
    # Generate unique test emails for this run
    test_email_1 = f"test_{uuid.uuid4().hex[:8]}@example.com"
    test_email_2 = f"test_{uuid.uuid4().hex[:8]}@example.com"
    test_password = "testpass123"
    
    # Store tokens and user data
    user1_token = None
    user1_data = None
    user2_token = None
    user2_data = None
    test_record_id = None
    
    # ==================== TEST 1: Root Endpoint ====================
    print("\n[TEST 1] GET /api/ - Root endpoint")
    try:
        resp = requests.get(f"{BASE_URL}/")
        runner.test(
            "Root endpoint returns 200",
            resp.status_code == 200,
            f"Expected 200, got {resp.status_code}"
        )
        data = resp.json()
        runner.test(
            "Root endpoint returns correct message",
            data.get("message") == "Maritime Ops API",
            f"Expected 'Maritime Ops API', got {data.get('message')}"
        )
    except Exception as e:
        runner.test("Root endpoint accessible", False, str(e))
    
    # ==================== TEST 2: Register - Valid User ====================
    print("\n[TEST 2] POST /api/auth/register - Valid registration")
    try:
        payload = {
            "name": "Test User One",
            "email": test_email_1,
            "password": test_password
        }
        resp = requests.post(f"{BASE_URL}/auth/register", json=payload)
        runner.test(
            "Register returns 200",
            resp.status_code == 200,
            f"Expected 200, got {resp.status_code}: {resp.text}"
        )
        
        if resp.status_code == 200:
            data = resp.json()
            runner.test(
                "Register returns token",
                "token" in data and data["token"],
                "Token missing in response"
            )
            runner.test(
                "Register returns user object",
                "user" in data,
                "User object missing in response"
            )
            
            if "user" in data:
                user = data["user"]
                runner.test(
                    "User has id field",
                    "id" in user and user["id"],
                    "User id missing"
                )
                runner.test(
                    "User has name field",
                    user.get("name") == "Test User One",
                    f"Expected 'Test User One', got {user.get('name')}"
                )
                runner.test(
                    "User has email field",
                    user.get("email") == test_email_1,
                    f"Expected {test_email_1}, got {user.get('email')}"
                )
                runner.test(
                    "User has initials field",
                    "initials" in user and user["initials"],
                    "Initials missing"
                )
                
                user1_token = data.get("token")
                user1_data = user
    except Exception as e:
        runner.test("Register valid user", False, str(e))
    
    # ==================== TEST 3: Register - Duplicate Email ====================
    print("\n[TEST 3] POST /api/auth/register - Duplicate email")
    try:
        payload = {
            "name": "Test User Duplicate",
            "email": test_email_1,  # Same email as user 1
            "password": test_password
        }
        resp = requests.post(f"{BASE_URL}/auth/register", json=payload)
        runner.test(
            "Duplicate email returns 400",
            resp.status_code == 400,
            f"Expected 400, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Duplicate email validation", False, str(e))
    
    # ==================== TEST 4: Register - Short Password ====================
    print("\n[TEST 4] POST /api/auth/register - Password < 4 chars")
    try:
        payload = {
            "name": "Test User Short Pass",
            "email": f"short_{uuid.uuid4().hex[:8]}@example.com",
            "password": "123"  # Only 3 characters
        }
        resp = requests.post(f"{BASE_URL}/auth/register", json=payload)
        runner.test(
            "Short password returns 400",
            resp.status_code == 400,
            f"Expected 400, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Short password validation", False, str(e))
    
    # ==================== TEST 5: Register - Empty Name ====================
    print("\n[TEST 5] POST /api/auth/register - Empty name")
    try:
        payload = {
            "name": "",  # Empty name
            "email": f"empty_{uuid.uuid4().hex[:8]}@example.com",
            "password": test_password
        }
        resp = requests.post(f"{BASE_URL}/auth/register", json=payload)
        runner.test(
            "Empty name returns 400",
            resp.status_code == 400,
            f"Expected 400, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Empty name validation", False, str(e))
    
    # ==================== TEST 6: Login - Valid Credentials ====================
    print("\n[TEST 6] POST /api/auth/login - Valid credentials")
    try:
        payload = {
            "email": test_email_1,
            "password": test_password
        }
        resp = requests.post(f"{BASE_URL}/auth/login", json=payload)
        runner.test(
            "Login returns 200",
            resp.status_code == 200,
            f"Expected 200, got {resp.status_code}: {resp.text}"
        )
        
        if resp.status_code == 200:
            data = resp.json()
            runner.test(
                "Login returns token",
                "token" in data and data["token"],
                "Token missing in response"
            )
            runner.test(
                "Login returns user object",
                "user" in data,
                "User object missing in response"
            )
    except Exception as e:
        runner.test("Login with valid credentials", False, str(e))
    
    # ==================== TEST 7: Login - Wrong Password ====================
    print("\n[TEST 7] POST /api/auth/login - Wrong password")
    try:
        payload = {
            "email": test_email_1,
            "password": "wrongpassword"
        }
        resp = requests.post(f"{BASE_URL}/auth/login", json=payload)
        runner.test(
            "Wrong password returns 401",
            resp.status_code == 401,
            f"Expected 401, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Wrong password validation", False, str(e))
    
    # ==================== TEST 8: Login - Non-existent Email ====================
    print("\n[TEST 8] POST /api/auth/login - Non-existent email")
    try:
        payload = {
            "email": f"nonexistent_{uuid.uuid4().hex[:8]}@example.com",
            "password": test_password
        }
        resp = requests.post(f"{BASE_URL}/auth/login", json=payload)
        runner.test(
            "Non-existent email returns 401",
            resp.status_code == 401,
            f"Expected 401, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Non-existent email validation", False, str(e))
    
    # ==================== TEST 9: Get Current User - With Token ====================
    print("\n[TEST 9] GET /api/auth/me - With valid token")
    if user1_token:
        try:
            headers = {"Authorization": f"Bearer {user1_token}"}
            resp = requests.get(f"{BASE_URL}/auth/me", headers=headers)
            runner.test(
                "Get current user returns 200",
                resp.status_code == 200,
                f"Expected 200, got {resp.status_code}: {resp.text}"
            )
            
            if resp.status_code == 200:
                data = resp.json()
                runner.test(
                    "Current user has correct email",
                    data.get("email") == test_email_1,
                    f"Expected {test_email_1}, got {data.get('email')}"
                )
        except Exception as e:
            runner.test("Get current user with token", False, str(e))
    else:
        runner.test("Get current user with token", False, "No token available from registration")
    
    # ==================== TEST 10: Get Current User - Without Token ====================
    print("\n[TEST 10] GET /api/auth/me - Without token")
    try:
        resp = requests.get(f"{BASE_URL}/auth/me")
        runner.test(
            "Get current user without token returns 401",
            resp.status_code == 401,
            f"Expected 401, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Get current user without token", False, str(e))
    
    # ==================== TEST 11: Get Current User - Invalid Token ====================
    print("\n[TEST 11] GET /api/auth/me - Invalid token")
    try:
        headers = {"Authorization": "Bearer invalid_garbage_token_12345"}
        resp = requests.get(f"{BASE_URL}/auth/me", headers=headers)
        runner.test(
            "Get current user with invalid token returns 401",
            resp.status_code == 401,
            f"Expected 401, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Get current user with invalid token", False, str(e))
    
    # ==================== TEST 12: Get Records - Demo Seeded Data ====================
    print("\n[TEST 12] GET /api/records - Demo seeded data")
    if user1_token:
        try:
            headers = {"Authorization": f"Bearer {user1_token}"}
            resp = requests.get(f"{BASE_URL}/records", headers=headers)
            runner.test(
                "Get records returns 200",
                resp.status_code == 200,
                f"Expected 200, got {resp.status_code}: {resp.text}"
            )
            
            if resp.status_code == 200:
                data = resp.json()
                
                # Check all module IDs are present
                expected_modules = ["bpjs-tk", "bpjs-kes", "follow-up-crew", "crew-leave", "crew-ppe"]
                for module in expected_modules:
                    runner.test(
                        f"Records contain module '{module}'",
                        module in data,
                        f"Module {module} not found in response"
                    )
                
                # Check record counts
                runner.test(
                    "bpjs-tk has 3 records",
                    len(data.get("bpjs-tk", [])) == 3,
                    f"Expected 3 records, got {len(data.get('bpjs-tk', []))}"
                )
                runner.test(
                    "bpjs-kes has 3 records",
                    len(data.get("bpjs-kes", [])) == 3,
                    f"Expected 3 records, got {len(data.get('bpjs-kes', []))}"
                )
                runner.test(
                    "follow-up-crew has 2 records",
                    len(data.get("follow-up-crew", [])) == 2,
                    f"Expected 2 records, got {len(data.get('follow-up-crew', []))}"
                )
                runner.test(
                    "crew-leave has 2 records",
                    len(data.get("crew-leave", [])) == 2,
                    f"Expected 2 records, got {len(data.get('crew-leave', []))}"
                )
                runner.test(
                    "crew-ppe has 2 records",
                    len(data.get("crew-ppe", [])) == 2,
                    f"Expected 2 records, got {len(data.get('crew-ppe', []))}"
                )
                
                # Check that records have id field
                if "bpjs-tk" in data and len(data["bpjs-tk"]) > 0:
                    first_record = data["bpjs-tk"][0]
                    runner.test(
                        "Records have id field",
                        "id" in first_record,
                        "Record missing id field"
                    )
        except Exception as e:
            runner.test("Get records with demo data", False, str(e))
    else:
        runner.test("Get records with demo data", False, "No token available")
    
    # ==================== TEST 13: Create Record ====================
    print("\n[TEST 13] POST /api/records/bpjs-tk - Create new record")
    if user1_token:
        try:
            headers = {"Authorization": f"Bearer {user1_token}"}
            payload = {
                "crew": "Test Crew Member",
                "ship": "MV Test Ship",
                "nik": "1234567890",
                "card": "TK-999",
                "wa": "628123456789",
                "status": "Pending",
                "notes": "Unit test record"
            }
            resp = requests.post(f"{BASE_URL}/records/bpjs-tk", json=payload, headers=headers)
            runner.test(
                "Create record returns 200",
                resp.status_code == 200,
                f"Expected 200, got {resp.status_code}: {resp.text}"
            )
            
            if resp.status_code == 200:
                data = resp.json()
                runner.test(
                    "Created record has id",
                    "id" in data and data["id"],
                    "Created record missing id"
                )
                runner.test(
                    "Created record has correct crew",
                    data.get("crew") == "Test Crew Member",
                    f"Expected 'Test Crew Member', got {data.get('crew')}"
                )
                
                test_record_id = data.get("id")
                
                # Verify the record appears in GET /api/records
                resp2 = requests.get(f"{BASE_URL}/records", headers=headers)
                if resp2.status_code == 200:
                    records_data = resp2.json()
                    bpjs_tk_records = records_data.get("bpjs-tk", [])
                    runner.test(
                        "bpjs-tk now has 4 records (3 seeded + 1 new)",
                        len(bpjs_tk_records) == 4,
                        f"Expected 4 records, got {len(bpjs_tk_records)}"
                    )
                    
                    # Check if new record is first (newest first)
                    if len(bpjs_tk_records) > 0:
                        runner.test(
                            "New record appears first (newest first)",
                            bpjs_tk_records[0].get("id") == test_record_id,
                            "New record not at the beginning of the list"
                        )
        except Exception as e:
            runner.test("Create new record", False, str(e))
    else:
        runner.test("Create new record", False, "No token available")
    
    # ==================== TEST 14: Update Record ====================
    print("\n[TEST 14] PUT /api/records/bpjs-tk/{id} - Update record")
    if user1_token and test_record_id:
        try:
            headers = {"Authorization": f"Bearer {user1_token}"}
            payload = {
                "crew": "Test Crew Member",
                "status": "Completed"
            }
            resp = requests.put(f"{BASE_URL}/records/bpjs-tk/{test_record_id}", json=payload, headers=headers)
            runner.test(
                "Update record returns 200",
                resp.status_code == 200,
                f"Expected 200, got {resp.status_code}: {resp.text}"
            )
            
            if resp.status_code == 200:
                data = resp.json()
                runner.test(
                    "Updated record has correct status",
                    data.get("status") == "Completed",
                    f"Expected 'Completed', got {data.get('status')}"
                )
                
                # Verify via GET
                resp2 = requests.get(f"{BASE_URL}/records", headers=headers)
                if resp2.status_code == 200:
                    records_data = resp2.json()
                    bpjs_tk_records = records_data.get("bpjs-tk", [])
                    updated_record = next((r for r in bpjs_tk_records if r.get("id") == test_record_id), None)
                    runner.test(
                        "Updated record confirmed via GET",
                        updated_record and updated_record.get("status") == "Completed",
                        "Updated record not found or status not updated"
                    )
        except Exception as e:
            runner.test("Update record", False, str(e))
    else:
        runner.test("Update record", False, "No token or record id available")
    
    # ==================== TEST 15: Delete Record ====================
    print("\n[TEST 15] DELETE /api/records/bpjs-tk/{id} - Delete record")
    if user1_token and test_record_id:
        try:
            headers = {"Authorization": f"Bearer {user1_token}"}
            resp = requests.delete(f"{BASE_URL}/records/bpjs-tk/{test_record_id}", headers=headers)
            runner.test(
                "Delete record returns 200",
                resp.status_code == 200,
                f"Expected 200, got {resp.status_code}: {resp.text}"
            )
            
            if resp.status_code == 200:
                data = resp.json()
                runner.test(
                    "Delete response has ok: true",
                    data.get("ok") == True,
                    f"Expected ok: true, got {data}"
                )
                
                # Try deleting again - should return 404
                resp2 = requests.delete(f"{BASE_URL}/records/bpjs-tk/{test_record_id}", headers=headers)
                runner.test(
                    "Deleting again returns 404",
                    resp2.status_code == 404,
                    f"Expected 404, got {resp2.status_code}"
                )
        except Exception as e:
            runner.test("Delete record", False, str(e))
    else:
        runner.test("Delete record", False, "No token or record id available")
    
    # ==================== TEST 16: Reset Records ====================
    print("\n[TEST 16] POST /api/records/reset - Reset to demo data")
    if user1_token:
        try:
            headers = {"Authorization": f"Bearer {user1_token}"}
            resp = requests.post(f"{BASE_URL}/records/reset", headers=headers)
            runner.test(
                "Reset records returns 200",
                resp.status_code == 200,
                f"Expected 200, got {resp.status_code}: {resp.text}"
            )
            
            if resp.status_code == 200:
                data = resp.json()
                runner.test(
                    "Reset returns full records map",
                    "bpjs-tk" in data and "bpjs-kes" in data,
                    "Reset response missing expected modules"
                )
                runner.test(
                    "bpjs-tk back to 3 records after reset",
                    len(data.get("bpjs-tk", [])) == 3,
                    f"Expected 3 records, got {len(data.get('bpjs-tk', []))}"
                )
        except Exception as e:
            runner.test("Reset records", False, str(e))
    else:
        runner.test("Reset records", False, "No token available")
    
    # ==================== TEST 17: Data Isolation - Create User 2 ====================
    print("\n[TEST 17] Data Isolation - Register second user")
    try:
        payload = {
            "name": "Test User Two",
            "email": test_email_2,
            "password": test_password
        }
        resp = requests.post(f"{BASE_URL}/auth/register", json=payload)
        runner.test(
            "Register second user returns 200",
            resp.status_code == 200,
            f"Expected 200, got {resp.status_code}: {resp.text}"
        )
        
        if resp.status_code == 200:
            data = resp.json()
            user2_token = data.get("token")
            user2_data = data.get("user")
    except Exception as e:
        runner.test("Register second user", False, str(e))
    
    # ==================== TEST 18: Data Isolation - Verify Separation ====================
    print("\n[TEST 18] Data Isolation - Verify user data separation")
    if user1_token and user2_token:
        try:
            # Create a test record for user 1
            headers1 = {"Authorization": f"Bearer {user1_token}"}
            payload = {
                "crew": "User 1 Exclusive Crew",
                "ship": "MV User1 Ship",
                "nik": "111111",
                "card": "TK-111",
                "wa": "628111111111",
                "status": "User1Only",
                "notes": "This should not appear for user 2"
            }
            resp1 = requests.post(f"{BASE_URL}/records/bpjs-tk", json=payload, headers=headers1)
            
            if resp1.status_code == 200:
                user1_record_id = resp1.json().get("id")
                
                # Get records for user 2
                headers2 = {"Authorization": f"Bearer {user2_token}"}
                resp2 = requests.get(f"{BASE_URL}/records", headers=headers2)
                
                if resp2.status_code == 200:
                    user2_records = resp2.json()
                    
                    # User 2 should have their own seeded data
                    runner.test(
                        "User 2 has their own seeded data",
                        len(user2_records.get("bpjs-tk", [])) == 3,
                        f"Expected 3 seeded records for user 2, got {len(user2_records.get('bpjs-tk', []))}"
                    )
                    
                    # User 2 should NOT see user 1's test record
                    user2_bpjs_tk = user2_records.get("bpjs-tk", [])
                    user1_record_in_user2 = any(r.get("id") == user1_record_id for r in user2_bpjs_tk)
                    runner.test(
                        "User 2 does NOT see User 1's records",
                        not user1_record_in_user2,
                        "User 1's record found in User 2's data - data isolation broken!"
                    )
                    
                    # Verify user 2 cannot see user 1's specific record content
                    user1_crew_in_user2 = any(r.get("crew") == "User 1 Exclusive Crew" for r in user2_bpjs_tk)
                    runner.test(
                        "User 2 does NOT see User 1's crew data",
                        not user1_crew_in_user2,
                        "User 1's crew data found in User 2's records"
                    )
        except Exception as e:
            runner.test("Data isolation verification", False, str(e))
    else:
        runner.test("Data isolation verification", False, "Missing tokens for both users")
    
    # ==================== TEST 19: Invalid Module ID ====================
    print("\n[TEST 19] POST /api/records/invalid-module - Invalid module ID")
    if user1_token:
        try:
            headers = {"Authorization": f"Bearer {user1_token}"}
            payload = {"test": "data"}
            resp = requests.post(f"{BASE_URL}/records/does-not-exist", json=payload, headers=headers)
            runner.test(
                "Invalid module ID returns 404",
                resp.status_code == 404,
                f"Expected 404, got {resp.status_code}"
            )
        except Exception as e:
            runner.test("Invalid module ID", False, str(e))
    else:
        runner.test("Invalid module ID", False, "No token available")
    
    # ==================== TEST 20: Records Without Token ====================
    print("\n[TEST 20] GET /api/records - Without token")
    try:
        resp = requests.get(f"{BASE_URL}/records")
        runner.test(
            "Get records without token returns 401",
            resp.status_code == 401,
            f"Expected 401, got {resp.status_code}"
        )
    except Exception as e:
        runner.test("Get records without token", False, str(e))
    
    # ==================== SUMMARY ====================
    success = runner.summary()
    return 0 if success else 1

if __name__ == "__main__":
    exit(main())
