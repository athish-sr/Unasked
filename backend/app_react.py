"""
Flask Backend for React Frontend
Main API server handling all routes for the educational platform
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
import os
import json
from pathlib import Path

# Import from existing modules
from video_generator import generate_concept_video, CONCEPTS, OUTPUT_DIR

app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend

# Enable file uploads and outputs
app.config['MAX_CONTENT_LENGTH'] = 500 * 1024 * 1024  # 500MB max
app.config['UPLOAD_FOLDER'] = str(OUTPUT_DIR)

# Data constants
CONCEPTS_LIST = [
    "Biodiversity",
    "Nomenclature",
    "Identification",
    "Binomial Nomenclature",
    "Classification",
    "Taxon/Taxa",
    "Taxonomy",
    "Systematics",
    "Species",
    "Genus",
    "Family",
    "Order",
    "Class",
    "Phylum",
    "Division",
    "Kingdom",
    "Taxonomic Hierarchy"
]

# ==================== HEALTH & INFO ROUTES ====================

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({
        'status': 'ok',
        'message': 'React Backend API is running',
        'videoDirectory': str(OUTPUT_DIR),
        'videosGenerated': len(list(OUTPUT_DIR.glob('*.mp4')))
    })

@app.route('/api/concepts', methods=['GET'])
def get_concepts():
    """Return list of all Chapter 1 concepts"""
    return jsonify({
        'success': True,
        'concepts': CONCEPTS_LIST
    })

@app.route('/api/content', methods=['GET'])
def get_content():
    """Return chapter content from JSON files"""
    try:
        content_path = Path(__file__).parent.parent / 'unit1_content.json'
        terms_path = Path(__file__).parent.parent / 'unit1_key_terms_definitions.json'
        
        with open(content_path, 'r', encoding='utf-8') as f:
            content_data = json.load(f)
        
        with open(terms_path, 'r', encoding='utf-8') as f:
            terms_data = json.load(f)
        
        return jsonify({
            'success': True,
            'content': content_data,
            'terms': terms_data
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ==================== VIDEO GENERATION ROUTES ====================

@app.route('/api/generate-video', methods=['POST'])
def generate_video():
    """Generate video for a concept"""
    try:
        data = request.json
        concept = data.get('concept')
        api_key = data.get('apiKey')  # Optional, kept for compatibility
        
        if not concept:
            return jsonify({'success': False, 'error': 'Concept not provided'}), 400
        
        if concept not in CONCEPTS:
            return jsonify({'success': False, 'error': f'Concept {concept} not found'}), 400
        
        # Generate video
        video_path = generate_concept_video(concept, api_key)
        
        if video_path and os.path.exists(video_path):
            video_filename = os.path.basename(video_path)
            return jsonify({
                'success': True,
                'message': f'Video generated successfully',
                'videoFile': video_filename,
                'videoPath': str(video_path)
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to generate video'
            }), 500
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/video/<filename>', methods=['GET'])
def get_video(filename):
    """Serve generated video file"""
    try:
        file_path = OUTPUT_DIR / filename
        
        if not file_path.exists():
            return jsonify({'error': 'Video not found'}), 404
        
        return send_file(str(file_path), mimetype='video/mp4')
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# ==================== OLLAMA AI ROUTES ====================

@app.route('/api/ollama/generate', methods=['POST'])
def ollama_generate():
    """Proxy for Ollama API - generate questions for activities"""
    import requests
    try:
        data = request.json
        prompt = data.get('prompt')
        model = data.get('model', 'llama3')
        
        ollama_url = os.getenv('OLLAMA_API_URL', 'http://localhost:11434')
        
        response = requests.post(
            f'{ollama_url}/api/generate',
            json={
                'model': model,
                'prompt': prompt,
                'stream': False
            },
            timeout=120  # Increased to 120 seconds for longer prompts
        )
        
        if response.status_code == 200:
            return jsonify({
                'success': True,
                'data': response.json()
            })
        else:
            return jsonify({
                'success': False,
                'error': f'Ollama API error: {response.status_code}'
            }), response.status_code
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ==================== GEMINI AI ROUTES ====================

@app.route('/api/gemini/generate', methods=['POST'])
def gemini_generate():
    """Proxy for Gemini API - story generation"""
    import requests
    try:
        data = request.json
        api_key = data.get('apiKey')
        prompt = data.get('prompt')
        
        if not api_key or not prompt:
            return jsonify({
                'success': False,
                'error': 'API key and prompt required'
            }), 400
        
        print(f"prompt: {prompt}")
        url = f'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key={api_key}'
        
        request_body = {
            'contents': [{
                'parts': [{
                    'text': prompt
                }]
            }],
            'generationConfig': {
                'temperature': 0.7,
                'maxOutputTokens': 2048,  # Increased to account for thinking tokens
                'topK': 40,
                'topP': 0.95
            }
        }
        
        response = requests.post(
            url,
            headers={'Content-Type': 'application/json'},
            json=request_body,
            timeout=30
        )
        
        print(f"Gemini API Status Code: {response.status_code}")
        
        if response.status_code == 200:
            response_data = response.json()
            print(f"Gemini API response: {response_data}")
            return jsonify({
                'success': True,
                'data': response_data
            })
        else:
            error_detail = response.text
            print(f"Gemini API Error: {error_detail}")
            return jsonify({
                'success': False,
                'error': f'Gemini API error: {response.status_code}',
                'details': error_detail
            }), response.status_code
    
    except requests.exceptions.RequestException as e:
        print(f"Request Exception: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Request error: {str(e)}'
        }), 500
    
    except Exception as e:
        print(f"General Exception: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ==================== LEARNING PROGRESS ROUTES ====================

# In-memory storage (can be replaced with database)
user_progress = {}

@app.route('/api/progress/save', methods=['POST'])
def save_progress():
    """Save user learning progress"""
    try:
        data = request.json
        user_id = data.get('userId', 'default_user')
        progress_data = data.get('progress')
        
        user_progress[user_id] = progress_data
        
        return jsonify({
            'success': True,
            'message': 'Progress saved'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/progress/load', methods=['GET'])
def load_progress():
    """Load user learning progress"""
    try:
        user_id = request.args.get('userId', 'default_user')
        progress_data = user_progress.get(user_id, {})
        
        return jsonify({
            'success': True,
            'progress': progress_data
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ==================== ERROR TRACKING ROUTES ====================

user_errors = {}

@app.route('/api/errors/log', methods=['POST'])
def log_error():
    """Log user errors for revision"""
    try:
        data = request.json
        user_id = data.get('userId', 'default_user')
        error_data = data.get('error')
        
        if user_id not in user_errors:
            user_errors[user_id] = []
        
        user_errors[user_id].append(error_data)
        
        return jsonify({
            'success': True,
            'message': 'Error logged'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/errors/get', methods=['GET'])
def get_errors():
    """Get user errors for flashcard generation"""
    try:
        user_id = request.args.get('userId', 'default_user')
        errors = user_errors.get(user_id, [])
        
        return jsonify({
            'success': True,
            'errors': errors
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

# ==================== COIN & REWARD SYSTEM ROUTES ====================

# In-memory coin storage (can be replaced with database)
user_coins = {}
skipped_activities = {}  # Track which activities have been skipped per user

# Coin costs for skipping different activities
SKIP_COSTS = {
    'flipcards': 50,
    'fillblanks': 50,
    'matching': 75,
    'crossword': 75,
    'dyslexia_story': 100,
    'visual_audio': 75,
    'quiz': 100
}

# Coin rewards for winning mini-games
GAME_REWARDS = {
    'catch_ball': 30,
    'snake': 40,
    'flappy_bird': 50,
    'pong': 45,
    'whack_mole': 35,
    'memory_match': 40
}

@app.route('/api/coins/balance', methods=['GET'])
def get_coin_balance():
    """Get user's current coin balance"""
    try:
        user_id = request.args.get('userId', 'default_user')
        balance = user_coins.get(user_id, 0)
        
        return jsonify({
            'success': True,
            'userId': user_id,
            'balance': balance
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/coins/add', methods=['POST'])
def add_coins():
    """Add coins to user's balance (reward for winning games)"""
    try:
        data = request.json
        user_id = data.get('userId', 'default_user')
        amount = data.get('amount', 0)
        game_type = data.get('gameType', 'unknown')
        
        if amount < 0:
            return jsonify({
                'success': False,
                'error': 'Cannot add negative coins'
            }), 400
        
        # Validate game reward
        if game_type in GAME_REWARDS:
            amount = GAME_REWARDS[game_type]
        
        current_balance = user_coins.get(user_id, 0)
        new_balance = current_balance + amount
        user_coins[user_id] = new_balance
        
        return jsonify({
            'success': True,
            'message': f'Added {amount} coins',
            'userId': user_id,
            'balance': new_balance,
            'earned': amount
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/coins/spend', methods=['POST'])
def spend_coins():
    """Spend coins to skip an activity"""
    try:
        data = request.json
        user_id = data.get('userId', 'default_user')
        activity_type = data.get('activityType')
        concept = data.get('concept')
        
        if not activity_type or not concept:
            return jsonify({
                'success': False,
                'error': 'Activity type and concept required'
            }), 400
        
        # Get cost
        cost = SKIP_COSTS.get(activity_type, 50)
        current_balance = user_coins.get(user_id, 0)
        
        # Check if user has enough coins
        if current_balance < cost:
            return jsonify({
                'success': False,
                'error': 'Insufficient coins',
                'balance': current_balance,
                'cost': cost,
                'needed': cost - current_balance
            }), 400
        
        # Deduct coins
        new_balance = current_balance - cost
        user_coins[user_id] = new_balance
        
        # Mark activity as skipped
        skip_key = f"{user_id}_{concept}_{activity_type}"
        if user_id not in skipped_activities:
            skipped_activities[user_id] = []
        skipped_activities[user_id].append(skip_key)
        
        return jsonify({
            'success': True,
            'message': f'Activity skipped for {cost} coins',
            'userId': user_id,
            'balance': new_balance,
            'spent': cost,
            'activitySkipped': activity_type,
            'concept': concept
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/coins/can-skip', methods=['POST'])
def can_skip_activity():
    """Check if user can skip an activity (has enough coins)"""
    try:
        data = request.json
        user_id = data.get('userId', 'default_user')
        activity_type = data.get('activityType')
        
        cost = SKIP_COSTS.get(activity_type, 50)
        current_balance = user_coins.get(user_id, 0)
        can_afford = current_balance >= cost
        
        return jsonify({
            'success': True,
            'canSkip': can_afford,
            'balance': current_balance,
            'cost': cost,
            'activityType': activity_type
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/coins/skip-costs', methods=['GET'])
def get_skip_costs():
    """Get all activity skip costs"""
    return jsonify({
        'success': True,
        'costs': SKIP_COSTS
    })

@app.route('/api/coins/game-rewards', methods=['GET'])
def get_game_rewards():
    """Get all game reward amounts"""
    return jsonify({
        'success': True,
        'rewards': GAME_REWARDS
    })

# ==================== ANALYTICS & TRACKING ====================

# Analytics data storage
user_analytics = {}  # {user_id: {concept: {activity: {attempts, mistakes, completed, scores}}}}

def init_user_analytics(user_id):
    """Initialize analytics structure for a user"""
    if user_id not in user_analytics:
        user_analytics[user_id] = {
            'concepts_completed': [],
            'activity_data': {},  # {concept: {activity_type: {attempts, mistakes, scores, completed}}}
            'total_activities': 0,
            'total_mistakes': 0,
            'total_time_spent': 0,
            'last_active': None
        }

@app.route('/api/analytics/track', methods=['POST'])
def track_analytics():
    """Track user activity performance"""
    try:
        data = request.get_json()
        user_id = data.get('userId', 'default_user')
        concept = data.get('concept')
        activity_type = data.get('activityType')  # 'flipcards', 'fillblanks', 'matching', etc.
        mistakes = data.get('mistakes', 0)
        score = data.get('score', 0)
        completed = data.get('completed', False)
        time_spent = data.get('timeSpent', 0)
        
        init_user_analytics(user_id)
        
        # Create concept entry if not exists
        if concept not in user_analytics[user_id]['activity_data']:
            user_analytics[user_id]['activity_data'][concept] = {}
        
        # Create activity entry if not exists
        if activity_type not in user_analytics[user_id]['activity_data'][concept]:
            user_analytics[user_id]['activity_data'][concept][activity_type] = {
                'attempts': 0,
                'mistakes': [],
                'scores': [],
                'completed': False,
                'best_score': 0,
                'total_time': 0
            }
        
        # Update activity data
        activity_data = user_analytics[user_id]['activity_data'][concept][activity_type]
        activity_data['attempts'] += 1
        activity_data['mistakes'].append(mistakes)
        activity_data['scores'].append(score)
        activity_data['total_time'] += time_spent
        activity_data['best_score'] = max(activity_data['best_score'], score)
        
        if completed:
            activity_data['completed'] = True
        
        # Update global stats
        user_analytics[user_id]['total_mistakes'] += mistakes
        user_analytics[user_id]['total_time_spent'] += time_spent
        
        from datetime import datetime
        user_analytics[user_id]['last_active'] = datetime.now().isoformat()
        
        return jsonify({
            'success': True,
            'message': 'Analytics tracked successfully'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/analytics/complete-concept', methods=['POST'])
def complete_concept():
    """Mark a concept as completed"""
    try:
        data = request.get_json()
        user_id = data.get('userId', 'default_user')
        concept = data.get('concept')
        
        init_user_analytics(user_id)
        
        if concept not in user_analytics[user_id]['concepts_completed']:
            user_analytics[user_id]['concepts_completed'].append(concept)
        
        return jsonify({
            'success': True,
            'message': f'Concept {concept} marked as completed'
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/analytics/get', methods=['GET'])
def get_analytics():
    """Get user analytics data"""
    try:
        user_id = request.args.get('userId', 'default_user')
        
        init_user_analytics(user_id)
        
        analytics = user_analytics[user_id]
        
        # Calculate additional metrics
        concepts_data = []
        for concept, activities in analytics['activity_data'].items():
            total_mistakes = 0
            total_attempts = 0
            activities_completed = 0
            total_activities = len(activities)
            
            activity_breakdown = []
            for activity_type, data in activities.items():
                total_mistakes += sum(data['mistakes'])
                total_attempts += data['attempts']
                if data['completed']:
                    activities_completed += 1
                
                activity_breakdown.append({
                    'type': activity_type,
                    'attempts': data['attempts'],
                    'mistakes': sum(data['mistakes']),
                    'avgMistakes': sum(data['mistakes']) / len(data['mistakes']) if data['mistakes'] else 0,
                    'bestScore': data['best_score'],
                    'avgScore': sum(data['scores']) / len(data['scores']) if data['scores'] else 0,
                    'completed': data['completed'],
                    'totalTime': data['total_time']
                })
            
            concepts_data.append({
                'concept': concept,
                'totalMistakes': total_mistakes,
                'totalAttempts': total_attempts,
                'activitiesCompleted': activities_completed,
                'totalActivities': total_activities,
                'completionRate': (activities_completed / total_activities * 100) if total_activities > 0 else 0,
                'activities': activity_breakdown,
                'isCompleted': concept in analytics['concepts_completed']
            })
        
        # Sort by mistakes (descending) to highlight problem areas
        concepts_data.sort(key=lambda x: x['totalMistakes'], reverse=True)
        
        return jsonify({
            'success': True,
            'analytics': {
                'conceptsCompleted': analytics['concepts_completed'],
                'totalActivities': sum(len(acts) for acts in analytics['activity_data'].values()),
                'totalMistakes': analytics['total_mistakes'],
                'totalTimeSpent': analytics['total_time_spent'],
                'lastActive': analytics['last_active'],
                'conceptsData': concepts_data
            }
        })
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@app.route('/api/analytics/ai-feedback', methods=['POST'])
def ai_feedback():
    """Get AI-powered personalized feedback and recommendations"""
    try:
        data = request.get_json()
        user_id = data.get('userId', 'default_user')
        question = data.get('question', '')
        
        init_user_analytics(user_id)
        
        # Get user analytics
        analytics = user_analytics[user_id]
        
        # Build context for AI
        concepts_summary = []
        weak_areas = []
        
        for concept, activities in analytics['activity_data'].items():
            total_mistakes = sum(sum(data['mistakes']) for data in activities.values())
            total_attempts = sum(data['attempts'] for data in activities.values())
            
            concepts_summary.append(f"- {concept}: {total_attempts} attempts, {total_mistakes} mistakes")
            
            if total_mistakes > 5:  # Threshold for weak area
                weak_areas.append(concept)
        
        # Create prompt for Ollama
        prompt = f"""You are an educational AI assistant helping a biology student improve their learning.

Student Performance Summary:
{''.join(concepts_summary) if concepts_summary else '- No activity data yet'}

Completed Concepts: {', '.join(analytics['concepts_completed']) if analytics['concepts_completed'] else 'None'}
Total Mistakes: {analytics['total_mistakes']}
Weak Areas (high mistakes): {', '.join(weak_areas) if weak_areas else 'None identified yet'}

Student Question/Request: {question if question else 'What should I focus on improving?'}

Provide a helpful, encouraging response that:
1. Addresses the student's question if provided
2. Identifies specific areas to improve based on their mistakes
3. Suggests study strategies for weak areas
4. Encourages them on their progress
5. Recommends which concept to review next

Keep the response concise (150-200 words) and actionable."""

        # Call Ollama API
        import requests
        ollama_response = requests.post('http://localhost:11434/api/generate', 
            json={
                'model': 'llama3',
                'prompt': prompt,
                'stream': False
            },
            timeout=30
        )
        
        if ollama_response.status_code == 200:
            ai_response = ollama_response.json().get('response', '')
            
            return jsonify({
                'success': True,
                'feedback': ai_response,
                'weakAreas': weak_areas,
                'recommendations': weak_areas[:3] if weak_areas else []
            })
        else:
            return jsonify({
                'success': False,
                'error': 'AI service unavailable'
            }), 503
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e),
            'feedback': 'Unable to generate AI feedback at this time. Please try again later.'
        }), 500

# ==================== RUN SERVER ====================

if __name__ == '__main__':
    print("="*60)
    print("Starting React Backend Flask Server...")
    print(f"Video output directory: {OUTPUT_DIR}")
    print(f"Concepts available: {len(CONCEPTS_LIST)}")
    print("API Endpoints available:")
    print("  - GET  /api/health")
    print("  - GET  /api/concepts")
    print("  - GET  /api/content")
    print("  - POST /api/generate-video")
    print("  - GET  /api/video/<filename>")
    print("  - POST /api/ollama/generate")
    print("  - POST /api/gemini/generate")
    print("  - POST /api/progress/save")
    print("  - GET  /api/progress/load")
    print("  - POST /api/errors/log")
    print("  - GET  /api/errors/get")
    print("  - GET  /api/coins/balance")
    print("  - POST /api/coins/add")
    print("  - POST /api/coins/spend")
    print("  - POST /api/coins/can-skip")
    print("  - GET  /api/coins/skip-costs")
    print("  - GET  /api/coins/game-rewards")
    print("  - POST /api/analytics/track")
    print("  - POST /api/analytics/complete-concept")
    print("  - GET  /api/analytics/get")
    print("  - POST /api/analytics/ai-feedback")
    print("="*60)
    app.run(debug=True, port=5001, host='0.0.0.0')
