const notesGrid = document.getElementById("notesGrid");
const notesMessage = document.getElementById("notesMessage");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const uploadForm = document.getElementById("uploadForm");
const uploadMessage = document.getElementById("uploadMessage");
const uploadButton = document.getElementById("uploadButton");

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[char]);
}

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric", month: "short", day: "numeric"
  });
}

async function loadNotes() {
  notesMessage.textContent = "Loading notes...";
  notesGrid.innerHTML = "";
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set("search", searchInput.value.trim());
  if (categoryFilter.value !== "All") params.set("category", categoryFilter.value);

  try {
    const response = await fetch(`/api/notes?${params.toString()}`);
    if (!response.ok) throw new Error("Unable to load notes.");
    const notes = await response.json();
    notesMessage.textContent = `${notes.length} note(s) found.`;

    if (notes.length === 0) {
      notesGrid.innerHTML = '<div class="empty-state">No notes found. Try another search or upload the first note.</div>';
      return;
    }

    notesGrid.innerHTML = notes.map((note) => `
      <article class="note-card">
        <div class="note-top">
          <span class="note-type">${escapeHtml(note.category)}</span>
          <span class="file-mark" aria-hidden="true">📄</span>
        </div>
        <h3>${escapeHtml(note.title)}</h3>
        <p class="note-subject">${escapeHtml(note.subject)}</p>
        <p class="note-description">${escapeHtml(note.description || "No description provided.")}</p>
        <div class="note-meta">
          <span>By ${escapeHtml(note.uploaded_by)}</span>
          <span>${formatDate(note.created_at)}</span>
        </div>
        <a class="download-link" href="/api/notes/${Number(note.id)}/download">Download · ${escapeHtml(note.original_name)}</a>
      </article>
    `).join("");
  } catch (error) {
    notesMessage.textContent = error.message;
    notesGrid.innerHTML = '<div class="empty-state">Could not connect to the server. Check that the application is running.</div>';
  }
}

document.getElementById("searchButton").addEventListener("click", loadNotes);
categoryFilter.addEventListener("change", loadNotes);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") loadNotes();
});

uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  uploadMessage.textContent = "";
  uploadButton.disabled = true;
  uploadButton.textContent = "Uploading...";

  try {
    const formData = new FormData(uploadForm);
    const response = await fetch("/api/notes", {
      method: "POST",
      body: formData
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.message || "Upload failed.");

    uploadMessage.textContent = result.message;
    uploadMessage.style.color = "#16804a";
    uploadForm.reset();
    await loadNotes();
    document.getElementById("browse").scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    uploadMessage.textContent = error.message;
    uploadMessage.style.color = "#b42318";
  } finally {
    uploadButton.disabled = false;
    uploadButton.textContent = "Upload note";
  }
});

loadNotes();
