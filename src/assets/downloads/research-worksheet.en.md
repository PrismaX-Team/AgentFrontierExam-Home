# Research objective and evaluation worksheet

Use this worksheet for an AFE L1 research challenge with a defined objective. Complete the parts that apply. You can incorporate your answers into the task instructions, scoring notes or supplementary materials. A separate worksheet is optional. Enter team and authorization information in the submission form. For an initial proposal, list any missing items. Complete the evaluation implementation and gather evidence before formal evaluation.

## Research objective and contribution

- **Research question.** What specific question will this task answer?
- **Prior work.** Which research, methods or datasets does the task build on? When did you check them?
- **Contribution.** What knowledge, method, object or evidence would a successful result add?
- **Scope.** Which conditions are fixed? Which methods may the agent explore? What information and budget does it have?

## Deliverables and verification

- **Core output.** What must the agent deliver? Examples include a candidate, a model, evidence for a mechanism, a map of a boundary or a proof.
- **Meaning of full credit.** What result establishes that the objective has been met? For an optimization task, give a fixed target and the expert reasoning behind it. A known full-score solution is optional.
- **Necessary conditions.** Which requirements must hold regardless of other strengths? Which equivalent solutions or unexpected but valid conclusions would you accept?
- **Evidence and judgment.** Which data, code, proofs or records support each claim? How will they be checked? If expert review is required, who will carry it out and how will they report their decision?
- **Limits of the evidence.** Which conclusions hold only in computation, simulation or the available data? Which require further experiments?

Use prose or the following table to record the evidence.

| Claim to verify | Where to find the evidence | Acceptance criteria and open questions |
| --- | --- | --- |
| State the scientific claim for this task. | Point to the material or the expected output. | Give a decision rule a reviewer can apply. Terms such as “reasonable” or “innovative” need specific criteria. |

## Scoring implementation

- Give the path to the scoring file and the function or entry point.
- Explain how the raw results map to 0–100. Keep the parameters in the implementation. A separate JSON table of endpoints would duplicate this information.
- Reference methods and scores are optional. You can leave them out if none are available.
- If a result can exceed the target, specify the evidence required. The numeric score stays capped at 100. Declare support in `metadata.afe.supports_over_target` and use `target_exceeded` in the result when applicable. This flag does not change the task’s AFE level.

## Existing verification and remaining work

List the checks already performed, their corresponding versions, known limitations and any technical help you need. Identify likely ways the verifier could reach the wrong conclusion. For example, how would it catch a well-written claim without evidence, a high-performing but invalid candidate, a budget overrun, or a causal claim based only on correlation?

You may use partial examples or clearly labeled synthetic cases to test the scoring logic while the full research problem is still open. Identify them as checks of the verifier so readers can distinguish them from scientific findings.
