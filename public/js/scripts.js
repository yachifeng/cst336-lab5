document.addEventListener("DOMContentLoaded", () => {
  let authorLinks = document.querySelectorAll(".author-link");

  for (let link of authorLinks) {
    link.addEventListener("click", getAuthorInfo);
  }
});

async function getAuthorInfo(event) {
  event.preventDefault();
  let authorId = this.id;

  if (!authorId) {
    console.error("Author ID is missing!");
    return;
  }

  try {
    let url = `/api/author/${authorId}`;
    let response = await fetch(url);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    let data = await response.json();

    if (data.length > 0) {
      let author = data[0];

      // Set modal title
      document.getElementById("modalAuthorName").innerText = `${author.firstName} ${author.lastName}`;

      // Standard neutral silhouette image as default fallback
      let fallbackImg = "https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png";

      // Default image from DB
      let portraitUrl = author.portrait ? author.portrait.replace("http://", "https://") : fallbackImg;

      // Local image for Einstein
      if (author.firstName === "Albert" && author.lastName === "Einstein") {
        portraitUrl = "/img/Einstein.png";
      }

      // Set modal body HTML
      let modalBody = document.getElementById("modalAuthorBody");
      modalBody.innerHTML = `
        <img src="${portraitUrl}" 
             alt="${author.firstName} ${author.lastName}" 
             class="img-fluid rounded mb-3 shadow-sm" 
             style="max-height: 250px; object-fit: cover;"
             onerror="this.onerror=null; this.src='${fallbackImg}';">
        <p><strong>Profession:</strong> ${author.profession || 'N/A'}</p>
        <p><strong>Country:</strong> ${author.country || 'N/A'}</p>
        <p><strong>Born:</strong> ${author.dob ? author.dob.substring(0, 10) : 'N/A'} | <strong>Died:</strong> ${author.dod ? author.dod.substring(0, 10) : 'N/A'}</p>
        <hr>
        <p class="text-start">${author.biography || ''}</p>
      `;

      // Show Bootstrap Modal
      let myModal = new bootstrap.Modal(document.getElementById('authorModal'));
      myModal.show();
    }
  } catch (err) {
    console.error("Error fetching author details:", err);
  }
}