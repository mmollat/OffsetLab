export function bindFeedbackStore(pool, {sealed=false}={}) {
  return async function submit(id, bucket, payload) {
    const {rows}=await pool.query(
      sealed ? "select outcome, receipt from offset_feedback.submit_sealed($1::uuid, $2::bytea, $3::jsonb)" : "select outcome, receipt from offset_feedback.submit($1::uuid, $2::bytea, $3::jsonb)",
      [id,bucket,JSON.stringify(payload)]
    );
    if(rows.length!==1) throw new Error("invalid store result");
    return rows[0];
  };
}
