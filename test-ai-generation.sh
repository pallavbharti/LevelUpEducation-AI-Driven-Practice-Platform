#!/bin/bash

# Test AI Question Generation for LevelUpEducation
# Tests Hard difficulty generation across different subjects

API_URL="http://localhost:3001"

echo "🧪 Testing AI Question Generation"
echo "=================================="
echo ""

# Step 1: Login to get token
echo "📝 Step 1: Logging in..."
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"student@studyy.com","password":"student123"}')

ACCESS_TOKEN=$(echo "$LOGIN_RESPONSE" | jq -r '.data.accessToken' 2>/dev/null)

if [ -z "$ACCESS_TOKEN" ] || [ "$ACCESS_TOKEN" = "null" ]; then
  echo "❌ Login failed!"
  echo "$LOGIN_RESPONSE" | jq '.' 2>/dev/null || echo "$LOGIN_RESPONSE"
  exit 1
fi

echo "✅ Login successful"
echo ""

# Test 1: Hard Maths - GCD & LCM
echo "🧮 Test 1: Hard Maths - GCD & LCM"
echo "-----------------------------------"
RESPONSE=$(curl -s -X POST "$API_URL/api/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "topic": "GCD & LCM",
    "module": "Maths",
    "difficulty": "Hard",
    "count": 2,
    "questionType": "Subjective"
  }')

if echo "$RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
  echo "✅ Hard Maths generation successful!"
  echo "$RESPONSE" | jq '.data.questions[] | {question: .question, difficulty: .difficulty}' 2>/dev/null
else
  echo "❌ Hard Maths generation failed!"
  echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
fi
echo ""

# Test 2: Hard Coding - Loops
echo "💻 Test 2: Hard Coding - Loops"
echo "-----------------------------------"
RESPONSE=$(curl -s -X POST "$API_URL/api/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "topic": "Loops",
    "module": "Coding",
    "difficulty": "Hard",
    "language": "Python",
    "count": 2,
    "questionType": "Subjective"
  }')

if echo "$RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
  echo "✅ Hard Coding generation successful!"
  echo "$RESPONSE" | jq '.data.questions[] | {question: .question, difficulty: .difficulty}' 2>/dev/null
else
  echo "❌ Hard Coding generation failed!"
  echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
fi
echo ""

# Test 3: Medium Maths - Algebra
echo "📐 Test 3: Medium Maths - Algebra"
echo "-----------------------------------"
RESPONSE=$(curl -s -X POST "$API_URL/api/generate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ACCESS_TOKEN" \
  -d '{
    "topic": "Algebra Basics",
    "module": "Maths",
    "difficulty": "Medium",
    "count": 1,
    "questionType": "MCQ"
  }')

if echo "$RESPONSE" | jq -e '.success == true' > /dev/null 2>&1; then
  echo "✅ Medium Maths generation successful!"
  echo "$RESPONSE" | jq '.data.questions[] | {question: .question, difficulty: .difficulty, options: .options}' 2>/dev/null
else
  echo "❌ Medium Maths generation failed!"
  echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
fi
echo ""

echo "=================================="
echo "✅ AI Generation Tests Complete"
