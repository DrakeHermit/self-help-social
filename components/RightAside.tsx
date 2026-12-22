type Props = {
  children?: React.ReactNode;
};

export const RightAside = ({ children }: Props) => {
  return (
    <aside
      aria-label="Your day"
      className="sticky top-[5.5rem] hidden max-h-[calc(100vh-7rem)] w-72 shrink-0 self-start overflow-y-auto xl:block 2xl:w-96"
    >
      {children}
    </aside>
  );
};
