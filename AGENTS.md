# RenMotor vehicle fit development
- Display specification provenance per field, not per vehicle. Distinguish original specs, same-generation references, and the exact used bike's measured values.
- Do not borrow weight from another trim or market, convert dry mass to curb weight, or promise the rider's feet will touch down. Record exact OEM source, dated scope and model code where known.
- Keep stock measurement records separate from OEM evidence. Use stable source listing ID, not family, name, or a short store code. Supply only reviewed shop readings; omit private information. Never turn example readings into live data.
- Keep production, Cloudflare schedules, Supabase and independent MotoBot untouched without explicit authorization. Run the failure-first test and review exact changes before committing/publishing.
- V4.3.1 smart-fit web preview lives in its own page and assets. Example measurements only exist inside the labeled demonstration, never in real inventory or customer records.
- V4.3.2 preview keeps the four-step finder and a single customer-facing hint per result; raw specs stay internal. Default to all results after a fit choice; unknown fit is not a reason to hide inventory.
