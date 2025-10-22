import React from 'react';
import './LowStockAlert.css';

interface LowStockItem {
  ItemID: number;
  NombreItem: string;
  CantidadDisponible: number;
  StockMinimo: number;
  Categoria: string;
  UnidadMedida: string;
}

interface LowStockAlertProps {
  items: LowStockItem[];
}

const LowStockAlert: React.FC<LowStockAlertProps> = ({ items }) => {
  return (
    <div className="low-stock-alert">
      <div className="low-stock-alert__header">
        <h3 className="low-stock-alert__title">
          <span className="low-stock-alert__icon">⚠️</span>
          Alerta de Stock Bajo
        </h3>
        <span className="low-stock-alert__count">
          {items.length} ítem{items.length !== 1 ? 's' : ''}
        </span>
      </div>
      
      <div className="low-stock-alert__content">
        <div className="low-stock-items">
          {items.slice(0, 5).map((item) => (
            <div key={item.ItemID} className="low-stock-item">
              <div className="low-stock-item__info">
                <h4 className="low-stock-item__name">{item.NombreItem}</h4>
                <p className="low-stock-item__category">{item.Categoria}</p>
              </div>
              <div className="low-stock-item__stock">
                <span className="low-stock-item__current">
                  {item.CantidadDisponible} {item.UnidadMedida}
                </span>
                <span className="low-stock-item__minimum">
                  Mín: {item.StockMinimo}
                </span>
              </div>
            </div>
          ))}
          
          {items.length > 5 && (
            <div className="low-stock-more">
              <p>Y {items.length - 5} ítem{items.length - 5 !== 1 ? 's' : ''} más...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LowStockAlert;