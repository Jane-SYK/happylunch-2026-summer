interface HeaderProps {
  title?: string;
  subtitle?: string;
  showLogo?: boolean;
}

const Header = ({ title = "LH 행복한 밥상", subtitle, showLogo = true }: HeaderProps) => {
  return (
    <header className="header-gradient text-primary-foreground py-8 px-4">
      <div className="container max-w-lg mx-auto text-center">
        {showLogo && (
          <div className="text-4xl mb-2">🍱</div>
        )}
        <h1 className="text-2xl font-bold mb-1">{title}</h1>
        {subtitle && (
          <p className="text-sm opacity-90">{subtitle}</p>
        )}
      </div>
    </header>
  );
};

export default Header;
