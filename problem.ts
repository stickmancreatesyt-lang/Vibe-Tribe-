export class Problem extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function need(ok: any, msg: string, status = 400): asserts ok {
  if (!ok) throw new Problem(msg, status);
}
