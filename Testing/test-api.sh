#!/bin/bash
# test-api.sh - API Testing Script
# Make executable: chmod +x test-api.sh
# Run: ./test-api.sh

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

API_URL="http://localhost:3000/api"

echo "========================================="
echo "IT Asset Management API - Test Suite"
echo "========================================="
echo ""

# Test 1: Health Check
echo -e "${YELLOW}Test 1: Health Check${NC}"
curl -s "${API_URL/\/api/}/api/health" | json_pp
echo ""
echo ""

# Test 2: Create IT Asset
echo -e "${YELLOW}Test 2: Create IT Asset${NC}"
ASSET_RESPONSE=$(curl -s -X POST "${API_URL}/assets" \
  -H "Content-Type: application/json" \
  -d '{
    "assetType": "Laptop",
    "location": "Manila Office",
    "description": "Dell Latitude 5420",
    "model": "LAT-5420",
    "status": "In Use",
    "count": 1,
    "notes": "Test asset from API"
  }')

echo "$ASSET_RESPONSE" | json_pp
ASSET_ID=$(echo "$ASSET_RESPONSE" | grep -o '"_id":"[^"]*' | grep -o '[^"]*$' | tail -1)
echo -e "${GREEN}Created Asset ID: $ASSET_ID${NC}"
echo ""
echo ""

# Test 3: Get All Assets
echo -e "${YELLOW}Test 3: Get All Assets${NC}"
curl -s "${API_URL}/assets" | json_pp
echo ""
echo ""

# Test 4: Get Single Asset
if [ ! -z "$ASSET_ID" ]; then
    echo -e "${YELLOW}Test 4: Get Single Asset${NC}"
    curl -s "${API_URL}/assets/${ASSET_ID}" | json_pp
    echo ""
    echo ""
fi

# Test 5: Update Asset
if [ ! -z "$ASSET_ID" ]; then
    echo -e "${YELLOW}Test 5: Update Asset${NC}"
    curl -s -X PUT "${API_URL}/assets/${ASSET_ID}" \
      -H "Content-Type: application/json" \
      -d '{
        "status": "Maintenance",
        "notes": "Updated via API test"
      }' | json_pp
    echo ""
    echo ""
fi

# Test 6: Create Assignee
echo -e "${YELLOW}Test 6: Create Assignee${NC}"
ASSIGNEE_RESPONSE=$(curl -s -X POST "${API_URL}/assignees" \
  -H "Content-Type: application/json" \
  -d '{
    "fullName": "John Doe",
    "userId": "JDOE001",
    "businessUnit": "IT Department",
    "computerName": "IT-LAPTOP-001",
    "serialNumber": "SN123456789",
    "model": "Dell Latitude 5420",
    "remarks": "Test assignee"
  }')

echo "$ASSIGNEE_RESPONSE" | json_pp
ASSIGNEE_ID=$(echo "$ASSIGNEE_RESPONSE" | grep -o '"_id":"[^"]*' | grep -o '[^"]*$' | tail -1)
echo -e "${GREEN}Created Assignee ID: $ASSIGNEE_ID${NC}"
echo ""
echo ""

# Test 7: Get All Assignees
echo -e "${YELLOW}Test 7: Get All Assignees${NC}"
curl -s "${API_URL}/assignees" | json_pp
echo ""
echo ""

# Test 8: Create FA Asset
echo -e "${YELLOW}Test 8: Create FA Asset${NC}"
FA_ASSET_RESPONSE=$(curl -s -X POST "${API_URL}/fa-assets" \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Manila",
    "assetType": "Computer",
    "assetNum": "FA-2025-001",
    "inventoryNum": "INV-001",
    "assetDescription": "Desktop Computer",
    "capitalizedOn": "2025-01-01",
    "model": "HP EliteDesk",
    "serialNumber": "HP123456",
    "assetStatus": "Available",
    "floorLocation": "3rd Floor"
  }')

echo "$FA_ASSET_RESPONSE" | json_pp
FA_ASSET_ID=$(echo "$FA_ASSET_RESPONSE" | grep -o '"_id":"[^"]*' | grep -o '[^"]*$' | tail -1)
echo -e "${GREEN}Created FA Asset ID: $FA_ASSET_ID${NC}"
echo ""
echo ""

# Test 9: Create Monitor
echo -e "${YELLOW}Test 9: Create Monitor${NC}"
MONITOR_RESPONSE=$(curl -s -X POST "${API_URL}/monitors" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "Dell P2422H",
    "serial": "MON123456",
    "floorLocation": "3rd Floor",
    "status": "Available"
  }')

echo "$MONITOR_RESPONSE" | json_pp
MONITOR_ID=$(echo "$MONITOR_RESPONSE" | grep -o '"_id":"[^"]*' | grep -o '[^"]*$' | tail -1)
echo -e "${GREEN}Created Monitor ID: $MONITOR_ID${NC}"
echo ""
echo ""

# Test 10: Get Dashboard Stats
echo -e "${YELLOW}Test 10: Get Dashboard Statistics${NC}"
curl -s "${API_URL}/stats" | json_pp
echo ""
echo ""

# Test 11: Export All Data
echo -e "${YELLOW}Test 11: Export All Data${NC}"
curl -s "${API_URL}/export/all" | json_pp
echo ""
echo ""

# Test 12: Filtering and Pagination
echo -e "${YELLOW}Test 12: Get Assets with Filtering${NC}"
curl -s "${API_URL}/assets?status=In%20Use&limit=10&page=1" | json_pp
echo ""
echo ""

# Test 13: Bulk Upload
echo -e "${YELLOW}Test 13: Bulk Upload Assets${NC}"
curl -s -X POST "${API_URL}/assets/bulk" \
  -H "Content-Type: application/json" \
  -d '[
    {
      "assetType": "Desktop",
      "location": "Manila Office",
      "description": "HP Desktop",
      "model": "HP-600",
      "status": "Available",
      "count": 5,
      "notes": "Bulk upload test 1"
    },
    {
      "assetType": "Monitor",
      "location": "Manila Office",
      "description": "Dell Monitor",
      "model": "P2422H",
      "status": "Available",
      "count": 10,
      "notes": "Bulk upload test 2"
    }
  ]' | json_pp
echo ""
echo ""

# Cleanup (Optional)
echo -e "${YELLOW}Cleanup: Delete Test Data${NC}"
echo "Would you like to delete the test data? (y/n)"
read -n 1 -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    if [ ! -z "$ASSET_ID" ]; then
        echo -e "${YELLOW}Deleting Asset...${NC}"
        curl -s -X DELETE "${API_URL}/assets/${ASSET_ID}" | json_pp
        echo ""
    fi
    
    if [ ! -z "$ASSIGNEE_ID" ]; then
        echo -e "${YELLOW}Deleting Assignee...${NC}"
        curl -s -X DELETE "${API_URL}/assignees/${ASSIGNEE_ID}" | json_pp
        echo ""
    fi
    
    if [ ! -z "$FA_ASSET_ID" ]; then
        echo -e "${YELLOW}Deleting FA Asset...${NC}"
        curl -s -X DELETE "${API_URL}/fa-assets/${FA_ASSET_ID}" | json_pp
        echo ""
    fi
    
    if [ ! -z "$MONITOR_ID" ]; then
        echo -e "${YELLOW}Deleting Monitor...${NC}"
        curl -s -X DELETE "${API_URL}/monitors/${MONITOR_ID}" | json_pp
        echo ""
    fi
    
    echo -e "${GREEN}Cleanup completed!${NC}"
fi

echo ""
echo "========================================="
echo "Test Suite Completed!"
echo "========================================="
