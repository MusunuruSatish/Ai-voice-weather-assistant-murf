import { useState } from "react"
import "./App.css"

function App() {

  const [city, setCity] = useState("")
  const [weatherText, setWeatherText] = useState("")
  const [temp, setTemp] = useState("")
  const [condition, setCondition] = useState("")
  const [humidity, setHumidity] = useState("")
  const [icon, setIcon] = useState("")
  const [loading, setLoading] = useState(false)

  const getWeatherVoice = async () => {
    if (!city) {
      alert("Enter city")
      return
    }

    try {
      setLoading(true)

      const res = await fetch("http://127.0.0.1:5000/weather-voice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ city })
      })

      const data = await res.json()

      if (data.error) {
        alert(data.error)
        setLoading(false)
        return
      }

      setWeatherText(data.text)

      // Extract values
      const tempMatch = data.text.match(/(\d+(\.\d+)?)/)
      if (tempMatch) setTemp(tempMatch[0])

      if (data.text.toLowerCase().includes("rain")) {
        setIcon("🌧")
        setCondition("Rainy")
      } else if (data.text.toLowerCase().includes("cloud")) {
        setIcon("☁️")
        setCondition("Cloudy")
      } else {
        setIcon("☀️")
        setCondition("Clear")
      }

      const humidityMatch = data.text.match(/humidity is (\d+)/i)
      if (humidityMatch) setHumidity(humidityMatch[1])

      // Play voice
      if (data.audio) {
        const audio = new Audio(data.audio)
        audio.play()
      }

      setLoading(false)

    } catch (err) {
      alert("Backend not running")
      setLoading(false)
    }
  }

  return (
    <div className="app">

      <div className="card">

        <h1>🌤 Weather AI</h1>

        <input
          placeholder="Enter city..."
          value={city}
          onChange={(e) => setCity(e.target.value)}
        />

        <button onClick={getWeatherVoice}>
          {loading ? "Loading..." : "Get Weather"}
        </button>

        {weatherText && (
          <div className="weather-card">

            <h2>{icon} {temp}°C</h2>
            <p className="condition">{condition}</p>

            <div className="details">
              <div>💧 Humidity: {humidity}%</div>
              <div>📍 City: {city}</div>
            </div>

            <p className="speech">{weatherText}</p>

          </div>
        )}

      </div>

    </div>
  )
}

export default App