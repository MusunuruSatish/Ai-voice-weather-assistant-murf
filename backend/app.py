from flask import Flask, request, jsonify
from flask_cors import CORS
import requests

app = Flask(__name__)
CORS(app)

# ⭐ YOUR KEYS
MURF_API_KEY = "ap2_961a3e73-a7e0-4f12-bc0a-2f971c21900d"
WEATHER_KEY = "e69f0077284c4949d960114ff951a229"


@app.route("/")
def home():
    return "AI Weather Backend Running"


@app.route("/weather-voice", methods=["POST"])
def weather_voice():

    try:
        city = request.json.get("city")

        if not city:
            return jsonify({"error": "City required"})

        # ⭐ WEATHER API
        weather_url = f"https://api.openweathermap.org/data/2.5/weather?q={city}&appid={WEATHER_KEY}&units=metric"

        weather_res = requests.get(weather_url)
        weather_data = weather_res.json()

        # ⭐ handle wrong city / API error
        if weather_res.status_code != 200:
            return jsonify({
                "error": weather_data.get("message", "Weather API error")
            })

        temp = weather_data["main"]["temp"]
        condition = weather_data["weather"][0]["description"]
        humidity = weather_data["main"]["humidity"]

        sentence = f"Current temperature in {city} is {temp} degree Celsius with {condition}. Humidity is {humidity} percent."

        print("WEATHER SENTENCE =", sentence)

        # ⭐ MURF API
        murf_url = "https://api.murf.ai/v1/speech/generate"

        headers = {
            "api-key": MURF_API_KEY,
            "Content-Type": "application/json"
        }

        payload = {
            "text": sentence,
            "voiceId": "en-US-natalie",
            "format": "mp3"
        }

        murf_res = requests.post(murf_url, json=payload, headers=headers)
        murf_data = murf_res.json()

        print("MURF RESPONSE =", murf_data)

        # ⭐ IMPORTANT → correct key
        audio_url = (
            murf_data.get("audioFile") or
            murf_data.get("audioFileUrl") or
            murf_data.get("audio_url") or
            murf_data.get("url")
        )

        return jsonify({
            "audio": audio_url,
            "text": sentence
        })

    except Exception as e:
        print("ERROR =", str(e))
        return jsonify({"error": "Server crash"})


if __name__ == "__main__":
    app.run(debug=True)