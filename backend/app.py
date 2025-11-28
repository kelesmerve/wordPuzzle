from flask import Flask, jsonify, request
from flask_cors import CORS
from game_engine import engine # Motorumuzu içe aktar

app = Flask(__name__)
# React'in farklı bir porttan (localhost:3000) istek atmasına izin ver
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

@app.route('/api/new-game', methods=['GET'])
def new_game():
    """Yeni bir oyun grafı oluşturur ve döndürür."""
    try:
        game_data = engine.create_new_game()
        if "error" in game_data:
             return jsonify(game_data), 500
        return jsonify(game_data)
    except Exception as e:
        return jsonify({"error": str(e)}), 500
@app.route('/api/check-guess', methods=['POST'])
def check_guess():
    """Frontend'den gelen tahmini kontrol eder."""
    data = request.get_json()
    
    game_id = data.get('gameId')
    node_id = data.get('nodeId')
    guess = data.get('guess')

    if not all([game_id, node_id, guess]):
        return jsonify({"error": "Eksik veri"}), 400

    result = engine.check_guess(game_id, node_id, guess)
    
    if "error" in result:
        return jsonify(result), 404
        
    return jsonify(result)

if __name__ == '__main__':
    # Sunucuyu 5000 portunda çalıştır
    app.run(debug=True, port=5000)