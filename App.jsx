
import React, { useState, useEffect, useRef } from "react";

const styles = {
  page: {
    minHeight: "100vh",
    background: "#f1f7f6",
    fontFamily: "Arial, sans-serif",
    color: "#183b3a",
    padding: "24px",
    boxSizing: "border-box"
  },
  container: {
    maxWidth: "1050px",
    margin: "auto"
  },
  header: {
    background: "#075e54",
    color: "#ffffff",
    padding: "25px",
    borderRadius: "18px",
    marginBottom: "25px"
  },
  card: {
    background: "#ffffff",
    color: "#183b3a",
    padding: "24px",
    borderRadius: "16px",
    marginBottom: "22px",
    boxShadow: "0 4px 18px rgba(0,0,0,0.05)"
  },
  button: {
    background: "#087f70",
    color: "#ffffff",
    border: "none",
    padding: "13px 20px",
    borderRadius: "9px",
    cursor: "pointer",
    margin: "6px",
    fontWeight: "bold"
  },
  input: {
    width: "100%",
    minHeight: "130px",
    padding: "14px",
    border: "1px solid #cbdad7",
    borderRadius: "10px",
    fontSize: "15px",
    boxSizing: "border-box",
    resize: "vertical",
    color: "#183b3a",
    background: "#ffffff"
  },
  field: {
    background: "#f2f8f6",
    color: "#183b3a",
    padding: "13px",
    borderRadius: "9px",
    marginTop: "10px"
  }
};

function App() {
  const [transcript, setTranscript] = useState("");
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");
  const [visitDetails, setVisitDetails] = useState(null);

  const [savedRecords, setSavedRecords] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("ashavaani_records")
      ) || [];
    } catch {
      return [];
    }
  });

  const recognitionRef = useRef(null);
  const finalTranscriptRef = useRef("");

  useEffect(() => {
    localStorage.setItem(
      "ashavaani_records",
      JSON.stringify(savedRecords)
    );
  }, [savedRecords]);

  const startRecording = () => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage("Please use Google Chrome for voice recording.");
      return;
    }

    if (recording) return;

    finalTranscriptRef.current = transcript.trim();

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let interimTranscript = "";

      for (
        let i = event.resultIndex;
        i < event.results.length;
        i++
      ) {
        const result = event.results[i];
        const spokenText = result[0].transcript;

        if (result.isFinal) {
          finalTranscriptRef.current +=
            (finalTranscriptRef.current ? " " : "") +
            spokenText.trim();
        } else {
          interimTranscript += spokenText;
        }
      }

      setTranscript(
        [
          finalTranscriptRef.current,
          interimTranscript
        ].filter(Boolean).join(" ")
      );
    };

    recognition.onerror = (event) => {
      setMessage("Voice error: " + event.error);
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
      setMessage("Recording stopped.");
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setRecording(true);
      setMessage("Listening... Speak naturally.");
    } catch {
      setRecording(false);
      setMessage("Could not start recording. Please try again.");
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    setRecording(false);
    setMessage("Recording stopped.");
  };

  const generateRecord = () => {
    if (!transcript.trim()) {
      setMessage("Please record or type a visit note first.");
      return;
    }

    const text = transcript.toLowerCase();

    const details = {
      visitType: text.includes("pregnan")
        ? "Pregnancy visit"
        : text.includes("newborn") || text.includes("baby")
        ? "Newborn visit"
        : "General home visit",

      pregnancy: text.includes("pregnan")
        ? "Pregnancy mentioned"
        : "Not mentioned",

      newborn: text.includes("newborn") || text.includes("baby")
        ? "Newborn mentioned"
        : "Not mentioned",

      immunisation:
        text.includes("immunisation") ||
        text.includes("immunization") ||
        text.includes("vaccin")
        ? "Immunisation mentioned"
        : "Not mentioned",

      feeding:
        text.includes("feeding") ||
        text.includes("breastfeed") ||
        text.includes("breast feed")
        ? "Feeding mentioned"
        : "Not mentioned",

      followUp:
        text.includes("follow up") ||
        text.includes("follow-up") ||
        text.includes("next visit")
        ? "Follow-up mentioned"
        : "Not mentioned",

      observations: transcript.trim()
    };

    setVisitDetails(details);
    setMessage("Visit record generated successfully!");
  };

  const saveVisitRecord = () => {
    if (!visitDetails) return;

    const newRecord = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      ...visitDetails
    };

    setSavedRecords((previous) => [
      newRecord,
      ...previous
    ]);

    setMessage("Visit record saved successfully!");
  };

  const deleteRecord = (id) => {
    setSavedRecords((previous) =>
      previous.filter((record) => record.id !== id)
    );
  };

  return (
    <div style={styles.page}>
      <style>{`
        h1, h2, h3 {
          color: #075e54;
        }

        p, small, strong {
          color: #183b3a;
        }

        textarea::placeholder {
          color: #718783;
        }

        button:hover {
          opacity: 0.88;
        }
      `}</style>

      <div style={styles.container}>

        <header style={styles.header}>
          <h1 style={{ color: "#ffffff", margin: 0 }}>
            🌿 ASHAVAANI
          </h1>
          <p style={{ color: "#ffffff" }}>
            Voice-powered field register for ASHA workers
          </p>
          <p style={{ color: "#d7eeea", fontSize: "13px" }}>
            Speak naturally. Create structured visit records.
          </p>
        </header>

        <div style={styles.card}>
          <h2>👋 Welcome to ASHAVAANI</h2>
          <p>Record your home visits using your voice without typing.</p>

          <div style={{
            display: "flex",
            gap: "15px",
            flexWrap: "wrap"
          }}>
            <div style={{ ...styles.field, flex: 1 }}>
              <h3>{savedRecords.length}</h3>
              <p>Saved Visits</p>
            </div>

            <div style={{ ...styles.field, flex: 1 }}>
              <h3>🎙️ Voice</h3>
              <p>Voice input</p>
            </div>
          </div>
        </div>

        <div style={styles.card}>
          <h2>🎙️ Record a New Visit</h2>
          <p>Press Start Recording and describe the home visit.</p>

          <button
            style={{
              ...styles.button,
              background: recording ? "#b83232" : "#087f70"
            }}
            onClick={recording ? stopRecording : startRecording}
          >
            {recording ? "⏹ Stop Recording" : "🎤 Start Recording"}
          </button>

          <textarea
            style={styles.input}
            placeholder="Your spoken visit notes will appear here. You can also type your notes..."
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              finalTranscriptRef.current = e.target.value;
            }}
          />

          <button
            style={styles.button}
            onClick={generateRecord}
          >
            ✨ Generate Visit Record
          </button>

          <button
            style={{ ...styles.button, background: "#647b78" }}
            onClick={() => {
              stopRecording();
              setTranscript("");
              finalTranscriptRef.current = "";
              setVisitDetails(null);
              setMessage("");
            }}
          >
            Clear
          </button>

          {message && (
            <p style={{ color: "#087f70", fontWeight: "bold" }}>
              {message}
            </p>
          )}
        </div>

        {visitDetails && (
          <div style={styles.card}>
            <h2>📋 Structured Visit Record</h2>

            {Object.entries(visitDetails).map(([key, value]) => (
              <div style={styles.field} key={key}>
                <strong>
                  {key.replace(/([A-Z])/g, " $1").toUpperCase()}
                </strong>
                <p style={{ marginBottom: 0 }}>{value}</p>
              </div>
            ))}

            <button
              style={styles.button}
              onClick={saveVisitRecord}
            >
              💾 Save Visit Record
            </button>
          </div>
        )}

        <div style={styles.card}>
          <h2>📚 Saved Visit Records</h2>

          {savedRecords.length === 0 ? (
            <p>No saved visits yet. Generate and save your first record!</p>
          ) : (
            savedRecords.map((record) => (
              <div
                key={record.id}
                style={{
                  ...styles.field,
                  marginBottom: "14px"
                }}
              >
                <h3>{record.visitType}</h3>
                <small>{record.date}</small>
                <p><strong>Pregnancy:</strong> {record.pregnancy}</p>
                <p><strong>Newborn:</strong> {record.newborn}</p>
                <p><strong>Immunisation:</strong> {record.immunisation}</p>
                <p><strong>Feeding:</strong> {record.feeding}</p>
                <p><strong>Follow-up:</strong> {record.followUp}</p>
                <p><strong>Notes:</strong> {record.observations}</p>

                <button
                  style={{
                    ...styles.button,
                    background: "#b83232"
                  }}
                  onClick={() => deleteRecord(record.id)}
                >
                  🗑️ Delete Record
                </button>
              </div>
            ))
          )}
        </div>

        <footer style={{
          textAlign: "center",
          padding: "20px",
          color: "#66817c",
          fontSize: "13px"
        }}>
          ASHAVAANI • Voice-powered community healthcare documentation
        </footer>

      </div>
    </div>
  );
}

export default App;
