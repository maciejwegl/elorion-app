type OperationsGroupProps = {
  date: string;
  children: React.ReactNode;
};

export function OperationsGroup({ date, children }: OperationsGroupProps) {
  return (
    <section className="operation-group">
      <div className="operation-date">{date}</div>

      <div className="operation-list">{children}</div>
    </section>
  );
}
