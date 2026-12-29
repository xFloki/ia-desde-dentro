(module
  (memory (export "mem") 1)
  ;; c += a · b.  a con pasos libres (rs, cs, en bytes); b y c, filas seguidas de m bytes. k y m/4, múltiplos de 4.
  (func (export "gemm") (param $a i32) (param $rs i32) (param $cs i32) (param $b i32) (param $c i32) (param $n i32) (param $k i32) (param $m i32)
    (local $ap i32) (local $bp i32) (local $kk i32) (local $fin i32) (local $p i32) (local $q i32) (local $r i32) (local $s i32) (local $t i32)
    (local $v0 v128) (local $v1 v128) (local $v2 v128) (local $v3 v128)
    (loop $i
      (local.set $ap (local.get $a)) (local.set $bp (local.get $b)) (local.set $kk (local.get $k))
      (loop $kl
        (local.set $v0 (v128.load32_splat (local.get $ap))) (local.set $ap (i32.add (local.get $ap) (local.get $cs)))
        (local.set $v1 (v128.load32_splat (local.get $ap))) (local.set $ap (i32.add (local.get $ap) (local.get $cs)))
        (local.set $v2 (v128.load32_splat (local.get $ap))) (local.set $ap (i32.add (local.get $ap) (local.get $cs)))
        (local.set $v3 (v128.load32_splat (local.get $ap))) (local.set $ap (i32.add (local.get $ap) (local.get $cs)))
        (local.set $p (local.get $bp)) (local.set $q (i32.add (local.get $p) (local.get $m)))
        (local.set $r (i32.add (local.get $q) (local.get $m))) (local.set $s (i32.add (local.get $r) (local.get $m)))
        (local.set $bp (i32.add (local.get $s) (local.get $m)))
        (local.set $t (local.get $c)) (local.set $fin (i32.add (local.get $c) (local.get $m)))
        (loop $j
          (v128.store (local.get $t)
            (f32x4.add (v128.load (local.get $t))
              (f32x4.add
                (f32x4.add (f32x4.mul (local.get $v0) (v128.load (local.get $p))) (f32x4.mul (local.get $v1) (v128.load (local.get $q))))
                (f32x4.add (f32x4.mul (local.get $v2) (v128.load (local.get $r))) (f32x4.mul (local.get $v3) (v128.load (local.get $s)))))))
          (local.set $p (i32.add (local.get $p) (i32.const 16))) (local.set $q (i32.add (local.get $q) (i32.const 16)))
          (local.set $r (i32.add (local.get $r) (i32.const 16))) (local.set $s (i32.add (local.get $s) (i32.const 16)))
          (br_if $j (i32.lt_u (local.tee $t (i32.add (local.get $t) (i32.const 16))) (local.get $fin))))
        (br_if $kl (local.tee $kk (i32.sub (local.get $kk) (i32.const 4)))))
      (local.set $a (i32.add (local.get $a) (local.get $rs))) (local.set $c (i32.add (local.get $c) (local.get $m)))
      (br_if $i (local.tee $n (i32.sub (local.get $n) (i32.const 1)))))))
