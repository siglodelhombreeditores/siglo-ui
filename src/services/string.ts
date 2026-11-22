export function camelize(subject: string, separator = '-') {
  return subject.split(separator).reduce(
    (carry, part) => carry + (carry ? part.substring(0, 1).toUpperCase() + part.substring(1) : part), ''
  )
}