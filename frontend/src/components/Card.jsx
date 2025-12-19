const Card = ({ children, className = '', padding = 'default' }) => {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    default: 'p-6',
    lg: 'p-8'
  };

  return (
    <div className={`bg-bg-secondary rounded-lg shadow-lg ${paddingStyles[padding]} ${className}`}>
      {children}
    </div>
  );
};

export default Card;
