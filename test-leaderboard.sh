#!/bin/bash

# Test script for leaderboard functionality
# Run this after starting the servers with `npm run dev`

echo "🧪 Testing Leaderboard Functionality"
echo "===================================="
echo ""

API_URL="http://localhost:3001"

# Test 1: Check if API is running
echo "1️⃣  Checking if API is running..."
curl -s "$API_URL/health" | grep -q "ok" && echo "✅ API is running" || echo "❌ API is not running"
echo ""

# Test 2: Check leaderboard endpoint (public)
echo "2️⃣  Fetching leaderboard data..."
LEADERBOARD=$(curl -s "$API_URL/api/leaderboard")
echo "$LEADERBOARD" | jq '.' 2>/dev/null || echo "$LEADERBOARD"
echo ""

# Test 3: Count participants
PARTICIPANTS=$(echo "$LEADERBOARD" | jq '.data.totalParticipants' 2>/dev/null)
echo "3️⃣  Total participants with progress: $PARTICIPANTS"
echo ""

# Test 4: Login as test student
echo "4️⃣  Logging in as test student..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"student@studyy.com","password":"student123"}')

ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.accessToken' 2>/dev/null)

if [ "$ACCESS_TOKEN" != "null" ] && [ -n "$ACCESS_TOKEN" ]; then
  echo "✅ Login successful"
  echo ""
  
  # Test 5: Record progress
  echo "5️⃣  Recording progress for topic 'math-gcd-lcm'..."
  PROGRESS_RESPONSE=$(curl -s -X POST "$API_URL/api/progress" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $ACCESS_TOKEN" \
    -d '{"topicId":"math-gcd-lcm","correct":true}')
  
  echo "$PROGRESS_RESPONSE" | jq '.' 2>/dev/null || echo "$PROGRESS_RESPONSE"
  echo ""
  
  # Test 6: Check updated leaderboard
  echo "6️⃣  Checking updated leaderboard..."
  UPDATED_LEADERBOARD=$(curl -s "$API_URL/api/leaderboard")
  NEW_PARTICIPANTS=$(echo "$UPDATED_LEADERBOARD" | jq '.data.totalParticipants' 2>/dev/null)
  echo "Total participants now: $NEW_PARTICIPANTS"
  echo ""
  
  echo "✅ All tests completed!"
else
  echo "❌ Login failed"
  echo "$LOGIN_RESPONSE"
fi

echo ""
echo "📊 To view the leaderboard in browser:"
echo "   http://localhost:5173/leaderboard"
