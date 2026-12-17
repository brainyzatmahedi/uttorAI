export async function processJob(job: { id?: string }) {
  return { jobId: job.id };
}
