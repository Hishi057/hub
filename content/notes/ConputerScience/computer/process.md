---
title: プロセス
---

プログラム実行の1単位がプロセスである。
OSの目的の一つは、プロセスごとに固有の資源(CPU、メモリ、スタックなど)を持っているかのような
振る舞いを見せることである。

具体的に`xv6`において、プロセスは以下のようなフィールドを持つ。

```c
struct proc {
    struct spinlock lock;
    enum procstate state; // 実行状態
    void *chan; // sleep時に待つ対象 wakeupの目印となる
    int killed;
    int xstate;
    int pid; // プロセスid

    struct proc *parent; // 親プロセスへのポインタ

    uint64 kstack; // カーネルスタックの仮想アドレス
    uint64 sz;
    pagetable_t pagetable; // ユーザページテーブル
    struct trapframe *trapframe; // ユーザモードのレジスタ状態
    struct context context;
    struct file *ofile[NOFILE];
    struct inode *cwd;
    char name[16]; // プロセス名
};
```

## 状態

`proc->state`で、プロセスは具体的に以下のような状態を持つ。

```c
enum procstate {
    UNUSED, // プロセス構造体が未使用
    USED, // プロセスが初期化している途中
    SLEEPING, // なんらかのイベントを待っている
    RUNNABLE, // 実行可能だがCPUが割り当てられていない
    RUNNING, // CPU上で実行中
    ZOMBIE // 実行を終了。親のwaitを待っている。
};
```

`xv6`において、プロセス構造体を固定長の配列として管理されていて、
例えば`shceduler`は`RUNNABLE`なプロセスを探して実行する。

## プロセスのsleepをwakeup

xv6における処理を紹介する。

```c
// sleep
void sleep(void *chan, struct spinlock *lk) {
    struct proc *p = myproc(); // 自分のプロセスを取得
    acquire(&p->lock); // プロセスの状態を保護
    release(lk); // 共有データなどの保護の解除
    p->chan = chan; // wakeupの時に使う目印
    p->state = SLEEPING; // 状態を変える
    sched(); // スケジューラに処理を切り替える
    p->chan = 0; // wakeupされたので目印が必要なくなった。初期化
    release(&p->lock); 
    acquire(lk);
}

// wakeup (割と単純)
void wakeup(void *chan) {
    struct proc *p;
    for (p = proc; p < &proc[NPROC]; p++) {
        if (p != myproc()) {
            acquire(&p->lock);
            if (p->state == SLEEPING &&
                p->chan == chan) {
                p->state = RUNNABLE;
            }
            release(&p->lock);
        }
    }
}
```