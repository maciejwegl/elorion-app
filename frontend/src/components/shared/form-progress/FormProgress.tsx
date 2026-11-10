import "./form-progress.css";

type FormProgressProps = {
  title: string;
  currentStep: number;
  totalSteps: number;
};

export function FormProgress({
  title,
  currentStep,
  totalSteps,
}: FormProgressProps) {
  return (
    <div className="form-progress">
      <div className="form-progress__header">
        <span className="form-progress__title">{title}</span>

        <span className="form-progress__label">
          Step {currentStep} of {totalSteps}
        </span>
      </div>

      <div
        className="form-progress__track"
        role="progressbar"
        aria-label={title}
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuenow={currentStep}
      >
        {Array.from({ length: totalSteps }, (_, index) => {
          const stepNumber = index + 1;

          return (
            <div
              key={stepNumber}
              className={`form-progress__segment ${
                stepNumber <= currentStep ? "is-active" : ""
              }`}
            ></div>
          );
        })}
      </div>
    </div>
  );
}
