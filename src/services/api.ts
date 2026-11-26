
export interface PredictionResponse {
  predicted_class: string
  confidence: number
  probabilities: Record<string, number>
  explanations?: {
    gradcam_heatmap?: string
    gradcam_overlay?: string
    lime?: string
    shap?: string
    shap_heatmap?: string
    shap_visualization?: string
  }
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    public code: 'config' | 'network' | 'response',
    message: string
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

// Convert backend relative image paths into absolute URLs.
function getAbsoluteImageUrl(path?: string): string | undefined {
  if (!path || !apiBaseUrl) {
    return undefined
  }

  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  return `${apiBaseUrl}${path.startsWith('/') ? '' : '/'}${path}`
}

export async function predictLeaf(
  image: File
): Promise<PredictionResponse> {

  if (!apiBaseUrl) {
    throw new ApiError(
      'config',
      'Prediction service is not configured.'
    )
  }

  const body = new FormData()
  body.append('file', image)

  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/predict`, {
      method: 'POST',
      body
    })
  } catch {
    throw new ApiError(
      'network',
      'Prediction service could not be reached.'
    )
  }

  if (!response.ok) {
    let message = `Analysis failed with status ${response.status}.`

    try {
      const payload = await response.json()

      if (typeof payload?.detail === 'string') {
        message = payload.detail
      }
    } catch {
      // Keep the status-based error message.
    }

    throw new ApiError('response', message)
  }

  try {
    const payload = await response.json()

    // Convert backend percentages into decimal values.
    const confidence = Number(payload.confidence) / 100

    const probabilities = Object.fromEntries(
      Object.entries(payload.all_predictions ?? {}).map(
        ([key, value]) => [key, Number(value) / 100]
      )
    )

    if (
      typeof payload.predicted_class !== 'string' ||
      !Number.isFinite(confidence) ||
      Object.keys(probabilities).length !== 3 ||
      Object.values(probabilities).some(
        value => !Number.isFinite(value)
      )
    ) {
      throw new Error('Invalid prediction response.')
    }

    const backendExplanations = payload.explanations ?? {}

    // Convert all XAI image paths into backend URLs.
    const explanations = {
      gradcam_heatmap: getAbsoluteImageUrl(
        backendExplanations.gradcam_heatmap
      ),

      gradcam_overlay: getAbsoluteImageUrl(
        backendExplanations.gradcam_overlay
      ),

      lime: getAbsoluteImageUrl(
        backendExplanations.lime
      ),

      shap: getAbsoluteImageUrl(
        backendExplanations.shap
      ),

      shap_heatmap: getAbsoluteImageUrl(
        backendExplanations.shap_heatmap
      ),

      shap_visualization: getAbsoluteImageUrl(
        backendExplanations.shap_visualization
      )
    }

    return {
      predicted_class: payload.predicted_class,
      confidence,
      probabilities,
      explanations
    }

  } catch {
    throw new ApiError(
      'response',
      'Invalid prediction response from backend.'
    )
  }
}
