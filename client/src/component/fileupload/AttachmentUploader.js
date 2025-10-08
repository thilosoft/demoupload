import { LitElement, html, css } from 'lit';


class AttachmentUploader extends LitElement {
  static styles = css`
    .attachment-container {
      margin: 10px 0;
    }
    .file-list {
      margin: 10px 0;
      font-size: 0.95em;
    }
    .batch-list {
      margin: 10px 0;
      font-size: 0.95em;
    }
    .batch {
      background: #e3f2fd;
      border: 1px solid #90caf9;
      border-radius: 4px;
      padding: 8px;
      margin-bottom: 8px;
      cursor: pointer;
      transition: background 0.2s;
    }
    .batch:hover {
      background: #bbdefb;
    }
    button {
      margin-top: 10px;
      padding: 6px 16px;
      background: #1976d2;
      color: #fff;
      border: none;
      border-radius: 4px;
      cursor: pointer;
    }
    button:disabled {
      background: #aaa;
      cursor: not-allowed;
    }
  `;

  static properties = {
    files: { type: Array },
    uploading: { type: Boolean },
    batches: { type: Array },
    selectedBatch: { type: Object },
  };

  constructor() {
    super();
    this.files = [];
    this.uploading = false;
    this.batches = [];
    this.selectedBatch = null;
  }

  render() {
    return html`
      <div class="attachment-container">
        <input type="file" multiple @change="${this.handleFileSelect}" />
        <div class="file-list">
          ${this.files.length > 0
            ? html`<ul>${this.files.map(file => html`<li>${file.name}</li>`)}</ul>`
            : html`<span>No files selected.</span>`}
        </div>
        <button @click="${this.handleBatchUploadAndNavigate}" ?disabled="${this.uploading || this.files.length === 0}">
          ${this.uploading ? 'Uploading...' : 'Upload'}
        </button>
      <uploaded-batch-list .batches="${this.batches}" .selectedBatch="${this.selectedBatch}"></uploaded-batch-list>
    </div>
  `;
  }

  handleFileSelect(event) {
    this.files = Array.from(event.target.files);
  }

  async handleBatchUploadAndNavigate() {
    if (this.files.length === 0) return;
    this.uploading = true;
    const batchId = 'batch_' + Date.now();
    const progressWindow = window.open('', '_blank');
    if (progressWindow) {
      progressWindow.document.write('<html><head><title>Upload Progress</title></head><body>');
      progressWindow.document.write(`<h2>Uploading Batch: ${batchId}</h2>`);
      progressWindow.document.write('<ul id="progress-list"></ul>');
      progressWindow.document.write('<div id="progress-status"></div>');
      progressWindow.document.write('</body></html>');
      progressWindow.document.close();
    }
    let uploadedCount = 0;
    let fileItems = [];
    try {
      if (progressWindow) {
        const listElem = progressWindow.document.getElementById('progress-list');
        fileItems = this.files.map(file => {
          const item = progressWindow.document.createElement('li');
          item.textContent = `Waiting: ${file.name}`;
          listElem.appendChild(item);
          return item;
        });
      }
      for (let i = 0; i < this.files.length; i++) {
        const file = this.files[i];
        if (progressWindow) {
          fileItems[i].textContent = `Uploading: ${file.name}`;
        }
        await this.uploadToS3(file, batchId);
        uploadedCount++;
        if (progressWindow) {
          fileItems[i].textContent = `Uploaded: ${file.name}`;
          const statusElem = progressWindow.document.getElementById('progress-status');
          statusElem.textContent = `Progress: ${uploadedCount} / ${this.files.length}`;
        }
      }
      this.batches = [
        ...this.batches,
        { batchId, files: [...this.files] }
      ];
      this.files = [];
      this.selectedBatch = null;
      if (progressWindow) {
        progressWindow.document.getElementById('progress-status').textContent = 'Upload Complete!';
      }
      this.dispatchEvent(new CustomEvent('batch-upload-success', { bubbles: true }));
      // Navigate to /batches after upload
      window.history.pushState({}, '', '/batches');
      window.dispatchEvent(new PopStateEvent('popstate'));
    } catch (error) {
      console.error('Batch upload error:', error);
      if (progressWindow) {
        progressWindow.document.getElementById('progress-status').textContent = 'Upload Failed!';
      }
      this.dispatchEvent(new CustomEvent('batch-upload-error', { bubbles: true, detail: error }));
    } finally {
      this.uploading = false;
    }
  }

  selectBatch(idx) {
    this.selectedBatch = this.batches[idx];
  }

  async uploadToS3(file, batchId) {
    try {
      // Use batchId as prefix for filename
      const s3Key = `${batchId}/${file.name}`;
      const response = await fetch('http://localhost:5000/api/get-presigned-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          filename: s3Key,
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
      console.log(`File ${file.name} uploaded successfully to batch ${batchId}!`);
    } catch (error) {
      throw error;
    }
  }
}

customElements.define('attachment-uploader', AttachmentUploader);
