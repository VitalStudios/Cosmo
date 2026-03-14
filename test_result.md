#====================================================================================================
# START - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================

# THIS SECTION CONTAINS CRITICAL TESTING INSTRUCTIONS FOR BOTH AGENTS
# BOTH MAIN_AGENT AND TESTING_AGENT MUST PRESERVE THIS ENTIRE BLOCK

# Communication Protocol:
# If the `testing_agent` is available, main agent should delegate all testing tasks to it.
#
# You have access to a file called `test_result.md`. This file contains the complete testing state
# and history, and is the primary means of communication between main and the testing agent.
#
# Main and testing agents must follow this exact format to maintain testing data. 
# The testing data must be entered in yaml format Below is the data structure:
# 
## user_problem_statement: {problem_statement}
## backend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.py"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## frontend:
##   - task: "Task name"
##     implemented: true
##     working: true  # or false or "NA"
##     file: "file_path.js"
##     stuck_count: 0
##     priority: "high"  # or "medium" or "low"
##     needs_retesting: false
##     status_history:
##         -working: true  # or false or "NA"
##         -agent: "main"  # or "testing" or "user"
##         -comment: "Detailed comment about status"
##
## metadata:
##   created_by: "main_agent"
##   version: "1.0"
##   test_sequence: 0
##   run_ui: false
##
## test_plan:
##   current_focus:
##     - "Task name 1"
##     - "Task name 2"
##   stuck_tasks:
##     - "Task name with persistent issues"
##   test_all: false
##   test_priority: "high_first"  # or "sequential" or "stuck_first"
##
## agent_communication:
##     -agent: "main"  # or "testing" or "user"
##     -message: "Communication message between agents"

# Protocol Guidelines for Main agent
#
# 1. Update Test Result File Before Testing:
#    - Main agent must always update the `test_result.md` file before calling the testing agent
#    - Add implementation details to the status_history
#    - Set `needs_retesting` to true for tasks that need testing
#    - Update the `test_plan` section to guide testing priorities
#    - Add a message to `agent_communication` explaining what you've done
#
# 2. Incorporate User Feedback:
#    - When a user provides feedback that something is or isn't working, add this information to the relevant task's status_history
#    - Update the working status based on user feedback
#    - If a user reports an issue with a task that was marked as working, increment the stuck_count
#    - Whenever user reports issue in the app, if we have testing agent and task_result.md file so find the appropriate task for that and append in status_history of that task to contain the user concern and problem as well 
#
# 3. Track Stuck Tasks:
#    - Monitor which tasks have high stuck_count values or where you are fixing same issue again and again, analyze that when you read task_result.md
#    - For persistent issues, use websearch tool to find solutions
#    - Pay special attention to tasks in the stuck_tasks list
#    - When you fix an issue with a stuck task, don't reset the stuck_count until the testing agent confirms it's working
#
# 4. Provide Context to Testing Agent:
#    - When calling the testing agent, provide clear instructions about:
#      - Which tasks need testing (reference the test_plan)
#      - Any authentication details or configuration needed
#      - Specific test scenarios to focus on
#      - Any known issues or edge cases to verify
#
# 5. Call the testing agent with specific instructions referring to test_result.md
#
# IMPORTANT: Main agent must ALWAYS update test_result.md BEFORE calling the testing agent, as it relies on this file to understand what to test next.

#====================================================================================================
# END - Testing Protocol - DO NOT EDIT OR REMOVE THIS SECTION
#====================================================================================================



#====================================================================================================
# Testing Data - Main Agent and testing sub agent both should log testing data below this section
#====================================================================================================

user_problem_statement: "Create Cosmic - a mobile app for people with dissociative disorders/plural systems to track alters, communication, memories, and fronting status with a galaxy/space aesthetic"

backend:
  - task: "Alter CRUD endpoints"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Created POST/GET/PUT/DELETE endpoints for alters with position, star_color, star_size, pronouns, description, notes, preferences fields"
      - working: true
        agent: "testing"
        comment: "✅ ALL CRUD operations working correctly - Tested POST (create Stella), GET (retrieve all & specific), PUT (update description/color), DELETE (cleanup). API handles all alter fields properly including position, star colors, pronouns, etc."

  - task: "Fronting status endpoints"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "POST/DELETE /fronting/{alter_id} to set/clear fronting, GET /fronting for current, GET /fronting/history"
      - working: true
        agent: "testing"
        comment: "✅ ALL fronting operations working correctly - Tested setting fronting, co-fronting with query param, clearing fronting status, retrieving current fronting alters and fronting history. Properly logs fronting changes to history collection."

  - task: "Connection endpoints"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "high"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "CRUD for alter connections with strength value (0-1)"
      - working: true
        agent: "testing"
        comment: "✅ ALL connection operations working correctly - Tested CRUD operations including duplicate connection prevention (returns 400 as expected), strength updates, proper connection deletion. Handles bidirectional connections properly."

  - task: "Message endpoints"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Internal messaging system between alters with from/to alter IDs, system-wide flag"
      - working: true
        agent: "testing"
        comment: "✅ ALL message operations working correctly - Tested creating direct messages between alters, system-wide messages, message filtering by alter ID, and message cleanup. Properly resolves alter names from IDs."

  - task: "Memory endpoints"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "medium"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Create/read/delete memories with mood, clarity, tagged alters, event type"
      - working: true
        agent: "testing"
        comment: "✅ ALL memory operations working correctly - Tested creating memories with all fields (title, content, mood, clarity, tagged alters, event type), retrieving memories, and deletion. Handles tagged alter arrays properly."

  - task: "System mood endpoint"
    implemented: true
    working: true
    file: "/app/backend/server.py"
    stuck_count: 0
    priority: "low"
    needs_retesting: false
    status_history:
      - working: "NA"
        agent: "main"
        comment: "GET/PUT for system weather status (clear, fog, storm, aurora, cloudy)"
      - working: true
        agent: "testing"
        comment: "✅ System mood operations working correctly - Fixed ObjectId serialization issue in GET endpoint. Tested retrieving mood (creates default if none exists) and updating mood with different weather states (storm, aurora, clear). Fixed minor bug in serialize_doc function for default mood creation."

frontend:
  - task: "Galaxy Map screen"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/index.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Interactive galaxy map with stars representing alters, connections shown as lines, add alter modal"

  - task: "Fronting Radar screen"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/radar.tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Circular radar showing fronting status with quick switch functionality"

  - task: "Alter Profile screen"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/alter/[id].tsx"
    stuck_count: 0
    priority: "high"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "View/edit alter profile with name, pronouns, description, notes, star color picker"

  - task: "Messages screen"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/messages.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "Internal messaging system with alter selector, system-wide messages"

  - task: "Settings screen"
    implemented: true
    working: "NA"
    file: "/app/frontend/app/(tabs)/settings.tsx"
    stuck_count: 0
    priority: "medium"
    needs_retesting: true
    status_history:
      - working: "NA"
        agent: "main"
        comment: "System weather selector, app lock toggle, about section"

metadata:
  created_by: "main_agent"
  version: "1.0"
  test_sequence: 2
  run_ui: true

test_plan:
  current_focus:
    - "Galaxy Map screen"
    - "Fronting Radar screen"
    - "Alter Profile screen"
    - "Messages screen"
  stuck_tasks: []
  test_all: true
  test_priority: "high_first"

agent_communication:
  - agent: "main"
    message: "Cosmic MVP implemented with Galaxy Map, Fronting Radar, Alter Profiles, Messages, Settings. Please test all backend API endpoints."
  - agent: "testing"
    message: "✅ BACKEND TESTING COMPLETE - All API endpoints tested and working correctly! Fixed one minor ObjectId serialization issue in system-mood GET endpoint. All CRUD operations, fronting system, connections, messages, memories, and system mood endpoints are fully functional. Ready for frontend testing or summary."
  - agent: "main"
    message: "User requested frontend UI testing. Please test: 1) Galaxy Map - star rendering, add alter, connections 2) Fronting Radar - quick switch fronting 3) Alter Profile - view/edit profile details 4) Messages - send message, alter picker"