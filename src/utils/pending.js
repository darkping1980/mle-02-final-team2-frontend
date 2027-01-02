// 진행 중인 요청을 이름으로 기록해 같은 요청이 두 번 나가지 않게 한다. 버튼의 빙글이도 이 기록을 본다.

/**
 * active: 진행 중인 이름을 담는 Set(화면에서는 reactive).
 * run(name, task): 같은 이름이 진행 중이면 task 를 부르지 않고 undefined. 끝나면(실패 포함) 이름을 지운다.
 */
export function createPending(active = new Set()) {
  return {
    has: (name) => active.has(name),
    async run(name, task) {
      if (active.has(name)) return undefined
      active.add(name)
      try {
        return await task()
      } finally {
        active.delete(name)
      }
    },
  }
}
