import { useEffect, useState } from "react";
import api from "./api";

const initialForm = {
  title: "",
  content: "",
};

function App() {
  const [notes, setNotes] = useState([]);
  const [formData, setFormData] = useState(initialForm);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    fetchNotes();
  }, []);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredNotes = normalizedSearch
    ? notes.filter((note) =>
        note.title.toLowerCase().includes(normalizedSearch)
      )
    : notes;

  const fetchNotes = async () => {
    try {
      const response = await api.get("/notes");
      setNotes(response.data);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage("Unable to load notes. Make sure the backend server is running.");
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      setErrorMessage("Title and content are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const response = await api.post("/notes", formData);
      setNotes((current) => [response.data, ...current]);
      setFormData(initialForm);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage("Unable to create note.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (noteId) => {
    try {
      await api.delete(`/notes/${noteId}`);
      setNotes((current) => current.filter((note) => note.id !== noteId));
      setErrorMessage("");
    } catch (error) {
      setErrorMessage("Unable to delete note.");
    }
  };

  return (
    <main className="page-shell">
      <section className="hero">
        <p className="eyebrow">React + Django REST Framework</p>
        <h1>Notes that stay quick and simple.</h1>
        <p className="hero-copy">
          Create, search, and remove notes from a clean full-stack workspace.
        </p>
      </section>

      <section className="layout">
        <article className="panel composer">
          <h2>Add a note</h2>
          <form onSubmit={handleSubmit} className="note-form">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              type="text"
              placeholder="Meeting ideas"
              value={formData.title}
              onChange={handleChange}
            />

            <label htmlFor="content">Content</label>
            <textarea
              id="content"
              name="content"
              rows="6"
              placeholder="Write your note here..."
              value={formData.content}
              onChange={handleChange}
            />

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save note"}
            </button>
          </form>
        </article>

        <article className="panel notes-panel">
          <div className="notes-toolbar">
            <div>
              <h2>Your notes</h2>
              <p>{filteredNotes.length} visible</p>
            </div>

            <input
              type="search"
              placeholder="Search by title"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          {errorMessage ? <div className="message error">{errorMessage}</div> : null}

          <div className="notes-grid">
            {filteredNotes.length > 0 ? (
              filteredNotes.map((note) => (
                <article key={note.id} className="note-card">
                  <div className="note-card-header">
                    <h3>{note.title}</h3>
                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDelete(note.id)}
                    >
                      Delete
                    </button>
                  </div>
                  <p className="note-content">{note.content}</p>
                  <time dateTime={note.created_at}>
                    {new Date(note.created_at).toLocaleString()}
                  </time>
                </article>
              ))
            ) : (
              <div className="empty-state">
                No notes found. Add one or adjust the search.
              </div>
            )}
          </div>
        </article>
      </section>
    </main>
  );
}

export default App;
