import { LitElement, html, css } from 'lit';

class FileUploader extends LitElement {
  static styles = css`
    input[type="file"] {
      margin: 10px 0;
    }
  `;

  render() {
    return html`
      <input type="file" @change="${this.handleFileUpload}" />
    `;
  }

  async handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    await this.uploadToS3(file);
  }

 async uploadToS3(file) {
  try {
    const response = await fetch('http://localhost:5000/api/get-presigned-url', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        filename: file.name,
        filetype: file.type
      })
    });

    if (!response.ok) {
      throw new Error('Failed to get presigned URL');
    }

    const { url } = await response.json();
    const uploadResponse = await fetch(url, {
      method: 'PUT',
      headers: {
        'Content-Type': file.type
      },
      body: file
    });

    if (!uploadResponse.ok) {
      throw new Error('Failed to upload file to S3');
    }

    console.log('File uploaded successfully!');
  } catch (error) {
    console.error('Upload error:', error);
  }
}

}

customElements.define('file-uploader', FileUploader);
