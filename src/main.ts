import * as core from '@actions/core'
import { HttpClient, HttpCodes } from '@actions/http-client'

/**
 * The main function for the action.
 *
 * @returns Resolves when the action is complete.
 */
export async function run(): Promise<void> {
  const name = core.getInput('name', { required: true })
  const type = core.getInput('type', { required: true })
  const metadata = core.getMultilineInput('metadata', { required: true })
  const apiEndpoint = core.getInput('api-endpoint', { required: true })
  const apiToken = core.getInput('api-token', { required: true })

  const metadataString = metadata.join('\n') // Join multiline input into a single string

  let metadataObject: Record<string, unknown>

  try {
    metadataObject = JSON.parse(metadataString) // Ensure metadata is valid JSON
  } catch (error) {
    if (error instanceof Error) {
      core.setFailed(`Invalid metadata JSON: ${error.message}`)
    } else {
      core.setFailed('Invalid metadata JSON: Unknown error')
    }
    return
  }

  const client = new HttpClient('job-creator-action')
  const response = await client.postJson(
    `${apiEndpoint}/api/job`,
    {
      name,
      type,
      metadata: metadataObject
    },
    {
      'Content-Type': 'application/json',
      Authorization: apiToken
    }
  )

  if (response.statusCode !== HttpCodes.OK) {
    core.setFailed(`Failed to create job: ${response.result}`)
    return
  }
}
