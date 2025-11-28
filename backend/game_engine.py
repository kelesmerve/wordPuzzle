import random
from collections import Counter
import uuid

class GameEngine:
    def __init__(self, data_path='data/clean_words.txt'):
        self.words = self._load_words(data_path)
        # Puan Katsayıları
        self.SCORE_EXACT = 3
        self.SCORE_PARTIAL = 1
        # Aktif oyunları hafızada tutmak için basit bir depo (Production'da Redis/DB kullanılır)
        self.active_games = {}

    def _load_words(self, path):
        """Kelime dosyasını okur ve listeye atar."""
        try:
            with open(path, 'r', encoding='utf-8') as f:
                # Boşlukları temizle, büyük harfe çevir, 5 harfli olduğundan emin ol
                word_list = [line.strip().upper() for line in f if len(line.strip()) == 5]
            return list(set(word_list)) # Tekrarları önlemek için set kullan
        except FileNotFoundError:
            print(f"Hata: {path} dosyası bulunamadı.")
            return []

    def calculate_relationship(self, word1, word2):
        """
        İki kelime arasındaki ilişkiyi ve detaylarını hesaplar.
        """
        exact_matches = []
        word1_list = list(word1)
        word2_list = list(word2)
        
        # 1. Adım: Tam Eşleşmeleri (Aynı Harf, Aynı Yer) Bul
        for i in range(5):
            if word1_list[i] == word2_list[i]:
                # Detay için harfi ve pozisyonu (0-indexli) kaydet
                exact_matches.append({"letter": word1_list[i], "pos": i})
                # Kısmi eşleşme hesabına katılmamaları için işaretle
                word1_list[i] = None 
                word2_list[i] = None

        # 2. Adım: Kısmi Eşleşmeleri (Aynı Harf, Farklı Yer) Bul
        # None olmayan kalan harflerin frekanslarını say
        c1 = Counter(c for c in word1_list if c is not None)
        c2 = Counter(c for c in word2_list if c is not None)
        
        partial_matches_list = []
        # İki kelimede de ortak olan harflerin kesişimini bul (min frekans)
        common = c1 & c2 
        # Kesişimdeki harfleri listeye dök (Örn: 'A'dan 2 tane varsa ['A', 'A'] olur)
        for letter, count in common.items():
            partial_matches_list.extend([letter] * count)

        # 3. Adım: Toplam Puan Hesabı
        total_score = (len(exact_matches) * self.SCORE_EXACT) + \
                      (len(partial_matches_list) * self.SCORE_PARTIAL)

        return {
            "score": total_score,
            "details": {
                "exact": exact_matches,
                "partial": partial_matches_list
            }
        }

    def create_new_game(self):
        """
        5 kelimelik tam grafı (K5) oluşturur ve API için hazırlar.
        """
        if len(self.words) < 5:
            return {"error": "Yeterli kelime yok."}

        # 1. 5 rastgele kelime seç (Bunlar çözüm olacak)
        selected_words = random.sample(self.words, 5)
        
        # 2. Düğümlere anonim ID'ler ata (Frontend'e kelimeleri göndermeyeceğiz)
        node_ids = [f"n{i+1}" for i in range(5)]
        solution_map = {node_id: word for node_id, word in zip(node_ids, selected_words)}

        # 3. Kenarları ve ağırlıklarını hesapla
        edges = []
        # Benzersiz çiftler için kombinasyon döngüsü
        for i in range(len(node_ids)):
            for j in range(i + 1, len(node_ids)):
                src_id = node_ids[i]
                target_id = node_ids[j]
                
                # Gerçek kelimeleri kullanarak ilişkiyi hesapla
                rel = self.calculate_relationship(solution_map[src_id], solution_map[target_id])
                
                edges.append({
                    "source": src_id,
                    "target": target_id,
                    "weight": rel["score"],
                    "details": rel["details"]
                })

        # Oyun verisini hazırla
        game_id = str(uuid.uuid4())

        public_nodes = []
        for i, nid in enumerate(node_ids):
           node_data = {"id": nid} 

           if i == 0:
              node_data["initialWord"] = solution_map[nid]

           public_nodes.append(node_data)


        game_data_public = {
            "gameId": game_id,
            # Frontend sadece ID'leri bilecek, kelimeleri değil
            "nodes": public_nodes,
            "edges": edges
        }

        # Çözümü backend'de sakla (Validation için)
        self.active_games[game_id] = solution_map
        
        return game_data_public
    def check_guess(self, game_id, node_id, user_guess):
        """Kullanıcının tahminini kontrol eder."""
        if game_id not in self.active_games:
            return {"error": "Oyun bulunamadı."}
        
        solution_map = self.active_games[game_id]
        if node_id not in solution_map:
             return {"error": "Geçersiz düğüm ID."}
             
        actual_word = solution_map[node_id]
        # Tahmin doğru mu? (Büyük harfe çevirerek karşılaştır)
        is_correct = (actual_word == user_guess.upper())
        
        return {"isCorrect": is_correct}
# Motoru başlat (Uygulama çalıştığında bir kez yüklenir)
engine = GameEngine()