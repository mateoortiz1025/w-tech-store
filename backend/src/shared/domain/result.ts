/**
 * Railway Oriented Programming (ROP) Result type.
 * Represents either a success track (Ok) or a failure track (Err).
 */
export type Ok<T> = {
  readonly ok: true;
  readonly value: T;
};

export type Err<E> = {
  readonly ok: false;
  readonly error: E;
};

export type Result<T, E> = Ok<T> | Err<E>;

export const ok = <T>(value: T): Ok<T> => ({
  ok: true,
  value,
});

export const fail = <E>(error: E): Err<E> => ({
  ok: false,
  error,
});

export const map = <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => U,
): Result<U, E> => (result.ok ? ok(fn(result.value)) : result);

export const flatMap = <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, E>,
): Result<U, E> => (result.ok ? fn(result.value) : result);

export const flatMapAsync = async <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => Promise<Result<U, E>>,
): Promise<Result<U, E>> => (result.ok ? fn(result.value) : result);

export const match = <T, E, R>(
  result: Result<T, E>,
  handlers: {
    onOk: (value: T) => R;
    onErr: (error: E) => R;
  },
): R => (result.ok ? handlers.onOk(result.value) : handlers.onErr(result.error));
