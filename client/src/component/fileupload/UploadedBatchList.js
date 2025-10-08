import { LitElement, html, css } from 'lit';

class UploadedBatchList extends LitElement {
  static styles = css`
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
  `;

  static properties = {
    batches: { type: Array },
    selectedBatch: { type: Object },
  };


  constructor() {
    super();
    this.batches = [];
    this.selectedBatch = null;
  }

  connectedCallback() {
    super.connectedCallback();
    this.fetchBatchesFromS3();
  }

  async fetchBatchesFromS3() {
    // Fetch batches from backend API that lists S3 batch folders and files
    try {
      const response = await fetch('http://localhost:5000/api/list-batches');
      if (!response.ok) throw new Error('Failed to fetch batches');
      const batches = await response.json();
      // batches should be [{ batchId, files: [{ name, size, status }] }]
      this.batches = batches;
      this.requestUpdate();
    } catch (error) {
      console.error('Error fetching batches:', error);
    }
  }

  render() {
    return html`
      <div class="batch-list">
        <h4>Batches</h4>
        ${this.batches.length > 0
          ? html`
              <table style="width:100%;border-collapse:collapse;">
                <thead>
                  <tr style="background:#f5f5f5;">
                    <th style="border:1px solid #90caf9;padding:8px;">Batch #</th>
                    <th style="border:1px solid #90caf9;padding:8px;">Size</th>
                    <th style="border:1px solid #90caf9;padding:8px;">Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${this.batches.map((batch, idx) => html`
                    <tr style="cursor:pointer;" @click="${() => this.openModal(idx)}">
                      <td style="border:1px solid #90caf9;padding:8px;">${idx + 1}</td>
                      <td style="border:1px solid #90caf9;padding:8px;">${batch.files.length} file(s)</td>
                      <td style="border:1px solid #90caf9;padding:8px;">${this.getBatchStatus(batch)}</td>
                    </tr>
                  `)}
                </tbody>
              </table>
            `
          : html`<span>No batches uploaded yet.</span>`}

        ${this.selectedBatch !== null ? this.renderModal() : ''}
      </div>
    `;
  }

  getBatchStatus(batch) {
    if (!batch.files || batch.files.length === 0) return 'No Files';
    if (batch.files.some(f => f.status === 'Uploading')) return 'Uploading';
    if (batch.files.some(f => f.status === 'Failed')) return 'Failed';
    return 'Uploaded';
  }

  openModal(idx) {
    this.selectedBatch = this.batches[idx];
    this.requestUpdate();
  }

  closeModal() {
    this.selectedBatch = null;
    this.requestUpdate();
  }

  renderModal() {
    const batch = this.selectedBatch;
    return html`
      <div style="position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;z-index:999;">
        <div style="background:#fff;padding:24px;border-radius:8px;min-width:320px;max-width:90vw;box-shadow:0 2px 8px rgba(0,0,0,0.2);">
          <h5>Batch Details</h5>
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#f5f5f5;">
                <th style="border:1px solid #90caf9;padding:8px;">File Name</th>
                <th style="border:1px solid #90caf9;padding:8px;">Size (KB)</th>
                <th style="border:1px solid #90caf9;padding:8px;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${batch.files.map(file => html`
                <tr>
                  <td style="border:1px solid #90caf9;padding:8px;">${file.name}</td>
                  <td style="border:1px solid #90caf9;padding:8px;">${(file.size/1024).toFixed(2)}</td>
                  <td style="border:1px solid #90caf9;padding:8px;">${file.status || 'Uploaded'}</td>
                </tr>
              `)}
            </tbody>
          </table>
          <div style="margin-top:16px;text-align:right;">
            <button @click="${this.closeModal}" style="padding:6px 16px;background:#1976d2;color:#fff;border:none;border-radius:4px;cursor:pointer;">Close</button>
          </div>
        </div>
      </div>
    `;
  }

  selectBatch(idx) {
    this.selectedBatch = this.batches[idx];
  }
}

customElements.define('uploaded-batch-list', UploadedBatchList);
