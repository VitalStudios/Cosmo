#!/usr/bin/env python3
import requests
import json
import sys
from datetime import datetime

# Backend URL
BASE_URL = "https://cosmic-map-5.preview.emergentagent.com/api"

class CosmicAPITester:
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})
        self.created_alter_ids = []
        self.created_connection_ids = []
        self.created_message_ids = []
        self.created_memory_ids = []
        
    def log_test(self, test_name, result, details=""):
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{status} - {test_name}")
        if details:
            print(f"   Details: {details}")
        print()
    
    def test_health_check(self):
        """Test basic health endpoints"""
        print("=== HEALTH CHECK TESTS ===")
        
        try:
            # Test root endpoint
            response = self.session.get(f"{BASE_URL}/")
            self.log_test("Root endpoint", response.status_code == 200, 
                         f"Status: {response.status_code}, Response: {response.json()}")
            
            # Test health endpoint  
            response = self.session.get(f"{BASE_URL}/health")
            self.log_test("Health endpoint", response.status_code == 200,
                         f"Status: {response.status_code}, Response: {response.json()}")
            return True
            
        except Exception as e:
            self.log_test("Health check", False, f"Exception: {str(e)}")
            return False

    def test_alter_crud(self):
        """Test Alter CRUD operations - HIGH PRIORITY"""
        print("=== ALTER CRUD TESTS ===")
        
        try:
            # Test GET all alters (should have existing data)
            response = self.session.get(f"{BASE_URL}/alters")
            get_all_success = response.status_code == 200
            existing_alters = response.json() if get_all_success else []
            self.log_test("GET /alters", get_all_success, 
                         f"Status: {response.status_code}, Found {len(existing_alters)} existing alters")
            
            # Test POST - Create new alter
            new_alter = {
                "name": "Stella",
                "pronouns": "she/her",
                "description": "A cosmic wanderer with stardust in her soul",
                "star_color": "#9D4EDD",
                "star_size": 1.2,
                "position": {"x": 0.3, "y": 0.7}
            }
            
            response = self.session.post(f"{BASE_URL}/alters", 
                                       data=json.dumps(new_alter))
            create_success = response.status_code == 200
            created_alter = response.json() if create_success else {}
            if create_success and 'id' in created_alter:
                self.created_alter_ids.append(created_alter['id'])
                alter_id = created_alter['id']
            else:
                alter_id = None
                
            self.log_test("POST /alters", create_success,
                         f"Status: {response.status_code}, Created alter: {created_alter.get('name', 'FAILED')}")
            
            if not alter_id:
                return False
                
            # Test GET specific alter
            response = self.session.get(f"{BASE_URL}/alters/{alter_id}")
            get_one_success = response.status_code == 200
            self.log_test("GET /alters/{id}", get_one_success,
                         f"Status: {response.status_code}, Retrieved alter: {response.json().get('name', 'FAILED') if get_one_success else 'FAILED'}")
            
            # Test PUT - Update alter
            update_data = {
                "description": "Updated: A cosmic wanderer exploring new galaxies",
                "star_color": "#E0AAFF",
                "notes": "Added some personal notes about cosmic journeys"
            }
            
            response = self.session.put(f"{BASE_URL}/alters/{alter_id}",
                                      data=json.dumps(update_data))
            update_success = response.status_code == 200
            self.log_test("PUT /alters/{id}", update_success,
                         f"Status: {response.status_code}, Updated alter with new description")
            
            # Test DELETE alter (will clean up our test data)
            response = self.session.delete(f"{BASE_URL}/alters/{alter_id}")
            delete_success = response.status_code == 200
            self.log_test("DELETE /alters/{id}", delete_success,
                         f"Status: {response.status_code}, Deleted alter")
            
            if delete_success:
                self.created_alter_ids.remove(alter_id)
            
            return get_all_success and create_success and get_one_success and update_success and delete_success
            
        except Exception as e:
            self.log_test("Alter CRUD", False, f"Exception: {str(e)}")
            return False

    def test_fronting_system(self):
        """Test Fronting system - HIGH PRIORITY"""
        print("=== FRONTING SYSTEM TESTS ===")
        
        try:
            # First get existing alters to use for fronting tests
            response = self.session.get(f"{BASE_URL}/alters")
            if response.status_code != 200:
                self.log_test("Fronting prerequisite - get alters", False, "Cannot get alters for fronting test")
                return False
                
            alters = response.json()
            if not alters:
                self.log_test("Fronting prerequisite", False, "No alters available for fronting test")
                return False
                
            alter_id = alters[0]['id']
            alter_name = alters[0]['name']
            
            # Test GET current fronting status
            response = self.session.get(f"{BASE_URL}/fronting")
            get_fronting_success = response.status_code == 200
            current_fronting = response.json() if get_fronting_success else []
            self.log_test("GET /fronting", get_fronting_success,
                         f"Status: {response.status_code}, Currently fronting: {len(current_fronting)} alters")
            
            # Test POST - Set alter as fronting (not co-fronting)
            response = self.session.post(f"{BASE_URL}/fronting/{alter_id}")
            set_fronting_success = response.status_code == 200
            self.log_test("POST /fronting/{alter_id}", set_fronting_success,
                         f"Status: {response.status_code}, Set {alter_name} as fronting")
            
            # Test POST - Set alter as co-fronting 
            if len(alters) > 1:
                co_fronting_id = alters[1]['id']
                co_fronting_name = alters[1]['name']
                response = self.session.post(f"{BASE_URL}/fronting/{co_fronting_id}?co_fronting=true")
                set_co_fronting_success = response.status_code == 200
                self.log_test("POST /fronting/{alter_id}?co_fronting=true", set_co_fronting_success,
                             f"Status: {response.status_code}, Set {co_fronting_name} as co-fronting")
            else:
                set_co_fronting_success = True
                self.log_test("POST /fronting/{alter_id}?co_fronting=true", True, "Skipped - only one alter available")
            
            # Test GET fronting history
            response = self.session.get(f"{BASE_URL}/fronting/history")
            get_history_success = response.status_code == 200
            history = response.json() if get_history_success else []
            self.log_test("GET /fronting/history", get_history_success,
                         f"Status: {response.status_code}, History entries: {len(history)}")
            
            # Test DELETE - Clear fronting
            response = self.session.delete(f"{BASE_URL}/fronting/{alter_id}")
            clear_fronting_success = response.status_code == 200
            self.log_test("DELETE /fronting/{alter_id}", clear_fronting_success,
                         f"Status: {response.status_code}, Cleared fronting for {alter_name}")
            
            return get_fronting_success and set_fronting_success and set_co_fronting_success and get_history_success and clear_fronting_success
            
        except Exception as e:
            self.log_test("Fronting System", False, f"Exception: {str(e)}")
            return False

    def test_connection_system(self):
        """Test Connection system - HIGH PRIORITY"""
        print("=== CONNECTION SYSTEM TESTS ===")
        
        try:
            # Get existing alters for connection tests
            response = self.session.get(f"{BASE_URL}/alters")
            if response.status_code != 200:
                self.log_test("Connection prerequisite - get alters", False, "Cannot get alters for connection test")
                return False
                
            alters = response.json()
            if len(alters) < 2:
                self.log_test("Connection prerequisite", False, "Need at least 2 alters for connection test")
                return False
                
            alter1_id = alters[0]['id']
            alter2_id = alters[1]['id']
            
            # Test GET all connections
            response = self.session.get(f"{BASE_URL}/connections")
            get_connections_success = response.status_code == 200
            existing_connections = response.json() if get_connections_success else []
            self.log_test("GET /connections", get_connections_success,
                         f"Status: {response.status_code}, Found {len(existing_connections)} existing connections")
            
            # Test POST - Create new connection (use different alters to avoid duplicate)
            alter3_id = alters[2]['id'] if len(alters) > 2 else alter2_id
            new_connection = {
                "alter1_id": alter1_id,
                "alter2_id": alter3_id,
                "strength": 0.8
            }
            
            response = self.session.post(f"{BASE_URL}/connections",
                                       data=json.dumps(new_connection))
            create_success = response.status_code == 200
            created_connection = response.json() if create_success else {}
            
            if create_success and 'id' in created_connection:
                connection_id = created_connection['id']
                self.created_connection_ids.append(connection_id)
            else:
                connection_id = None
                
            # Handle case where connection already exists
            if response.status_code == 400 and "already exists" in response.text:
                self.log_test("POST /connections", True,
                             f"Status: {response.status_code}, Connection already exists (expected behavior)")
                # Use existing connection for further tests
                if existing_connections:
                    connection_id = existing_connections[0]['id']
                    create_success = True
            else:
                self.log_test("POST /connections", create_success,
                             f"Status: {response.status_code}, Created connection with strength {created_connection.get('strength', 'FAILED')}")
            
            if not connection_id:
                return False
                
            # Test PUT - Update connection strength
            update_data = {"strength": 0.9}
            response = self.session.put(f"{BASE_URL}/connections/{connection_id}",
                                      data=json.dumps(update_data))
            update_success = response.status_code == 200
            self.log_test("PUT /connections/{id}", update_success,
                         f"Status: {response.status_code}, Updated connection strength to 0.9")
            
            # Test DELETE connection
            response = self.session.delete(f"{BASE_URL}/connections/{connection_id}")
            delete_success = response.status_code == 200
            self.log_test("DELETE /connections/{id}", delete_success,
                         f"Status: {response.status_code}, Deleted connection")
            
            if delete_success:
                self.created_connection_ids.remove(connection_id)
            
            return get_connections_success and create_success and update_success and delete_success
            
        except Exception as e:
            self.log_test("Connection System", False, f"Exception: {str(e)}")
            return False

    def test_messages(self):
        """Test Messages system - MEDIUM PRIORITY"""
        print("=== MESSAGES SYSTEM TESTS ===")
        
        try:
            # Get existing alters for message tests
            response = self.session.get(f"{BASE_URL}/alters")
            if response.status_code != 200:
                self.log_test("Message prerequisite - get alters", False, "Cannot get alters for message test")
                return False
                
            alters = response.json()
            if not alters:
                self.log_test("Message prerequisite", False, "No alters available for message test")
                return False
                
            alter1_id = alters[0]['id']
            alter2_id = alters[1]['id'] if len(alters) > 1 else alter1_id
            
            # Test GET all messages
            response = self.session.get(f"{BASE_URL}/messages")
            get_messages_success = response.status_code == 200
            existing_messages = response.json() if get_messages_success else []
            self.log_test("GET /messages", get_messages_success,
                         f"Status: {response.status_code}, Found {len(existing_messages)} existing messages")
            
            # Test POST - Create direct message
            direct_message = {
                "from_alter_id": alter1_id,
                "to_alter_id": alter2_id,
                "content": "Hey there! Just wanted to check in and see how you're doing in our shared headspace.",
                "is_system_wide": False
            }
            
            response = self.session.post(f"{BASE_URL}/messages",
                                       data=json.dumps(direct_message))
            create_direct_success = response.status_code == 200
            created_message = response.json() if create_direct_success else {}
            
            if create_direct_success and 'id' in created_message:
                message_id = created_message['id']
                self.created_message_ids.append(message_id)
            else:
                message_id = None
                
            self.log_test("POST /messages (direct)", create_direct_success,
                         f"Status: {response.status_code}, Created direct message")
            
            # Test POST - Create system-wide message
            system_message = {
                "from_alter_id": alter1_id,
                "content": "System-wide announcement: We're having a peaceful evening. All alters welcome to participate!",
                "is_system_wide": True
            }
            
            response = self.session.post(f"{BASE_URL}/messages",
                                       data=json.dumps(system_message))
            create_system_success = response.status_code == 200
            created_system_message = response.json() if create_system_success else {}
            
            if create_system_success and 'id' in created_system_message:
                system_message_id = created_system_message['id']
                self.created_message_ids.append(system_message_id)
            else:
                system_message_id = None
                
            self.log_test("POST /messages (system-wide)", create_system_success,
                         f"Status: {response.status_code}, Created system-wide message")
            
            # Test GET messages filtered by alter
            response = self.session.get(f"{BASE_URL}/messages?alter_id={alter1_id}")
            get_filtered_success = response.status_code == 200
            filtered_messages = response.json() if get_filtered_success else []
            self.log_test("GET /messages?alter_id={id}", get_filtered_success,
                         f"Status: {response.status_code}, Found {len(filtered_messages)} messages for alter")
            
            # Clean up test messages
            cleanup_success = True
            for msg_id in [message_id, system_message_id]:
                if msg_id:
                    response = self.session.delete(f"{BASE_URL}/messages/{msg_id}")
                    if response.status_code == 200:
                        self.created_message_ids.remove(msg_id)
                    else:
                        cleanup_success = False
            
            self.log_test("Message cleanup", cleanup_success, "Cleaned up test messages")
            
            return get_messages_success and create_direct_success and create_system_success and get_filtered_success
            
        except Exception as e:
            self.log_test("Messages System", False, f"Exception: {str(e)}")
            return False

    def test_system_mood(self):
        """Test System Mood endpoints - LOW PRIORITY"""
        print("=== SYSTEM MOOD TESTS ===")
        
        try:
            # Test GET system mood (should create default if none exists)
            response = self.session.get(f"{BASE_URL}/system-mood")
            get_mood_success = response.status_code == 200
            current_mood = response.json() if get_mood_success else {}
            self.log_test("GET /system-mood", get_mood_success,
                         f"Status: {response.status_code}, Current weather: {current_mood.get('weather', 'UNKNOWN')}")
            
            # Test PUT - Update system mood
            mood_updates = [
                {"weather": "storm", "notes": "Feeling turbulent today, lots of internal activity"},
                {"weather": "aurora", "notes": "Beautiful and magical vibes across the system"},
                {"weather": "clear", "notes": "Peaceful and calm, good communication flowing"}
            ]
            
            update_results = []
            for mood_data in mood_updates:
                response = self.session.put(f"{BASE_URL}/system-mood",
                                          data=json.dumps(mood_data))
                success = response.status_code == 200
                update_results.append(success)
                self.log_test(f"PUT /system-mood ({mood_data['weather']})", success,
                             f"Status: {response.status_code}, Updated mood to {mood_data['weather']}")
            
            all_updates_success = all(update_results)
            
            return get_mood_success and all_updates_success
            
        except Exception as e:
            self.log_test("System Mood", False, f"Exception: {str(e)}")
            return False

    def run_all_tests(self):
        """Run all API tests in priority order"""
        print("🌌 COSMIC API TESTING SUITE 🌌")
        print(f"Testing backend at: {BASE_URL}")
        print("=" * 50)
        
        # Track overall results
        test_results = {}
        
        # Health check first
        test_results['Health Check'] = self.test_health_check()
        
        if not test_results['Health Check']:
            print("❌ Health check failed - cannot continue with API tests")
            return test_results
        
        # High priority tests
        test_results['Alter CRUD'] = self.test_alter_crud()
        test_results['Fronting System'] = self.test_fronting_system() 
        test_results['Connection System'] = self.test_connection_system()
        
        # Medium priority tests
        test_results['Messages'] = self.test_messages()
        
        # Low priority tests
        test_results['System Mood'] = self.test_system_mood()
        
        # Cleanup any remaining test data
        self.cleanup_test_data()
        
        # Print summary
        print("=" * 50)
        print("🌌 TEST RESULTS SUMMARY 🌌")
        
        all_passed = True
        for test_name, result in test_results.items():
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} - {test_name}")
            if not result:
                all_passed = False
        
        print("=" * 50)
        overall_status = "✅ ALL TESTS PASSED" if all_passed else "❌ SOME TESTS FAILED"
        print(f"OVERALL: {overall_status}")
        
        return test_results
    
    def cleanup_test_data(self):
        """Clean up any remaining test data"""
        print("\n=== CLEANUP ===")
        
        # Clean up any remaining alters
        for alter_id in self.created_alter_ids[:]:
            try:
                response = self.session.delete(f"{BASE_URL}/alters/{alter_id}")
                if response.status_code == 200:
                    self.created_alter_ids.remove(alter_id)
                    print(f"✅ Cleaned up alter {alter_id}")
            except:
                pass
        
        # Clean up any remaining connections
        for conn_id in self.created_connection_ids[:]:
            try:
                response = self.session.delete(f"{BASE_URL}/connections/{conn_id}")
                if response.status_code == 200:
                    self.created_connection_ids.remove(conn_id)
                    print(f"✅ Cleaned up connection {conn_id}")
            except:
                pass
        
        # Clean up any remaining messages
        for msg_id in self.created_message_ids[:]:
            try:
                response = self.session.delete(f"{BASE_URL}/messages/{msg_id}")
                if response.status_code == 200:
                    self.created_message_ids.remove(msg_id)
                    print(f"✅ Cleaned up message {msg_id}")
            except:
                pass

if __name__ == "__main__":
    tester = CosmicAPITester()
    results = tester.run_all_tests()
    
    # Exit with appropriate code
    all_passed = all(results.values())
    sys.exit(0 if all_passed else 1)